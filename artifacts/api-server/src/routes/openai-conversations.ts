import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { conversations, messages, sources as sourcesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";
import { classifySafety, buildEscalationMessage, getEmergencyContacts } from "../lib/safety-classifier.js";
import { buildSystemPrompt } from "../lib/system-prompts.js";

const router: IRouter = Router();

router.get("/conversations", async (req, res) => {
  try {
    const all = await db.select().from(conversations).orderBy(conversations.id);
    const mapped = all.map((c) => ({
      id: c.id,
      title: c.title,
      mode: c.mode,
      language: c.language,
      createdAt: c.createdAt,
    }));
    res.json(mapped);
  } catch (err) {
    req.log.error({ err }, "Failed to list conversations");
    res.status(500).json({ error: "Failed to list conversations" });
  }
});

router.post("/conversations", async (req, res) => {
  try {
    const { title, mode, language } = req.body as {
      title: string;
      mode: string;
      language: string;
    };

    const [created] = await db
      .insert(conversations)
      .values({ title: title ?? "New conversation", mode: mode ?? "patient", language: language ?? "en" })
      .returning();

    res.status(201).json({
      id: created.id,
      title: created.title,
      mode: created.mode,
      language: created.language,
      createdAt: created.createdAt,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create conversation");
    res.status(500).json({ error: "Failed to create conversation" });
  }
});

router.get("/conversations/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const [conv] = await db.select().from(conversations).where(eq(conversations.id, id));
    if (!conv) {
      res.status(404).json({ error: "Conversation not found" });
      return;
    }

    const msgs = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, id))
      .orderBy(messages.id);

    res.json({
      id: conv.id,
      title: conv.title,
      mode: conv.mode,
      language: conv.language,
      createdAt: conv.createdAt,
      messages: msgs.map((m) => ({
        id: m.id,
        conversationId: m.conversationId,
        role: m.role,
        content: m.content,
        sources: JSON.parse(m.sourcesJson ?? "[]"),
        escalated: m.escalated,
        createdAt: m.createdAt,
      })),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get conversation");
    res.status(500).json({ error: "Failed to get conversation" });
  }
});

router.delete("/conversations/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const [conv] = await db.select().from(conversations).where(eq(conversations.id, id));
    if (!conv) {
      res.status(404).json({ error: "Conversation not found" });
      return;
    }
    await db.delete(conversations).where(eq(conversations.id, id));
    res.status(204).end();
  } catch (err) {
    req.log.error({ err }, "Failed to delete conversation");
    res.status(500).json({ error: "Failed to delete conversation" });
  }
});

router.get("/conversations/:id/messages", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const msgs = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, id))
      .orderBy(messages.id);

    res.json(
      msgs.map((m) => ({
        id: m.id,
        conversationId: m.conversationId,
        role: m.role,
        content: m.content,
        sources: JSON.parse(m.sourcesJson ?? "[]"),
        escalated: m.escalated,
        createdAt: m.createdAt,
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to list messages");
    res.status(500).json({ error: "Failed to list messages" });
  }
});

router.post("/conversations/:id/messages", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { content, mode, language } = req.body as {
    content: string;
    mode: string;
    language: string;
  };

  try {
    const [conv] = await db.select().from(conversations).where(eq(conversations.id, id));
    if (!conv) {
      res.status(404).json({ error: "Conversation not found" });
      return;
    }

    const safetyCheck = classifySafety(content);

    await db.insert(messages).values({
      conversationId: id,
      role: "user",
      content,
      sourcesJson: "[]",
      escalated: false,
    });

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    if (safetyCheck.triggered && safetyCheck.category) {
      const escalationText = buildEscalationMessage(safetyCheck.category, language ?? conv.language);

      await db.insert(messages).values({
        conversationId: id,
        role: "assistant",
        content: escalationText,
        sourcesJson: "[]",
        escalated: true,
      });

      const responseLanguage = language ?? conv.language ?? "en";
      res.write(`data: ${JSON.stringify({ content: escalationText, escalated: true, category: safetyCheck.category, emergencyContacts: getEmergencyContacts(responseLanguage) })}\n\n`);
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
      return;
    }

    const history = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, id))
      .orderBy(messages.id);

    const chatHistory = history.slice(-20).map((m) => ({
      role: m.role as "user" | "assistant" | "system",
      content: m.content,
    }));

    const systemPrompt = buildSystemPrompt(mode ?? conv.mode, language ?? conv.language);

    let fullResponse = "";

    const stream = await openai.chat.completions.create({
      model: "gpt-4o",
      max_completion_tokens: 8192,
      messages: [
        { role: "system", content: systemPrompt },
        ...chatHistory,
      ],
      stream: true,
    });

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) {
        fullResponse += delta;
        res.write(`data: ${JSON.stringify({ content: delta })}\n\n`);
      }
    }

    const sourcesMatch = fullResponse.match(/Sources?:\s*([^\n]+)/i);
    const sourceNames = sourcesMatch
      ? sourcesMatch[1].split(",").map((s) => s.trim()).filter(Boolean)
      : ["HSE", "RCPI Clinical Guidelines"];

    const allDbSources = await db.select().from(sourcesTable);
    const enrichedSources = sourceNames.map((name) => {
      const found = allDbSources.find(
        (s) =>
          s.title.toLowerCase().includes(name.toLowerCase()) ||
          name.toLowerCase().includes(s.organisation.toLowerCase())
      );
      if (found) {
        const audienceNote = found.audience === "clinician" ? "Clinical resource" : found.audience === "patient" ? "Patient resource" : "General resource";
        const excerpt = `${audienceNote}. ${found.category} — published by ${found.organisation}. Last reviewed: ${found.lastReviewed}.`;
        return { name: found.title, url: found.url, organisation: found.organisation, excerpt };
      }
      return { name, url: null, organisation: null, excerpt: null };
    });

    await db.insert(messages).values({
      conversationId: id,
      role: "assistant",
      content: fullResponse,
      sourcesJson: JSON.stringify(enrichedSources),
      escalated: false,
    });

    res.write(`data: ${JSON.stringify({ done: true, sources: enrichedSources })}\n\n`);
    res.end();
  } catch (err) {
    req.log.error({ err }, "Failed to send message");
    if (!res.headersSent) {
      res.status(500).json({ error: "Failed to process message" });
    } else {
      res.write(`data: ${JSON.stringify({ error: "An error occurred" })}\n\n`);
      res.end();
    }
  }
});

export default router;
