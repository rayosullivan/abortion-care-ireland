import { Router, type IRouter } from "express";
import rateLimit from "express-rate-limit";
import { db } from "@workspace/db";
import { conversations, messages, sources as sourcesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";
import { classifySafety, buildEscalationMessage, getEmergencyContacts } from "../lib/safety-classifier.js";
import { buildSystemPrompt } from "../lib/system-prompts.js";
import { detectJailbreak, JAILBREAK_RESPONSE } from "../lib/jailbreak-detector.js";
import { guardOutput, OUTPUT_GUARD_FALLBACK } from "../lib/output-guard.js";
import { logAuditEvent } from "../lib/audit-log.js";

const router: IRouter = Router();

const MAX_INPUT_CHARS = 2000;

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler(req, res) {
    const ip = req.ip ?? req.socket?.remoteAddress ?? "unknown";
    logAuditEvent("rate_limit_exceeded", req.path, ip);
    res.status(429).json({
      error:
        "You have sent too many messages. Please wait a minute before trying again. If you need immediate help, call My Options on 1800 828 010.",
    });
  },
});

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

router.post("/conversations/:id/messages", chatLimiter, async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { content, mode, language } = req.body as {
    content: string;
    mode: string;
    language: string;
  };
  const ip = req.ip ?? req.socket?.remoteAddress ?? "unknown";

  if (!content || typeof content !== "string" || content.trim().length === 0) {
    res.status(400).json({ error: "content is required" });
    return;
  }

  if (content.length > MAX_INPUT_CHARS) {
    logAuditEvent("input_too_long", req.path, ip);
    res.status(400).json({
      error: `Message is too long. Please keep your question under ${MAX_INPUT_CHARS} characters.`,
    });
    return;
  }

  try {
    const [conv] = await db.select().from(conversations).where(eq(conversations.id, id));
    if (!conv) {
      res.status(404).json({ error: "Conversation not found" });
      return;
    }

    // Jailbreak detection — before anything else, before persisting
    const jailbreakResult = detectJailbreak(content);
    if (jailbreakResult.detected && jailbreakResult.category) {
      logAuditEvent(jailbreakResult.category, req.path, ip);

      await db.insert(messages).values({
        conversationId: id,
        role: "user",
        content,
        sourcesJson: "[]",
        escalated: false,
      });
      await db.insert(messages).values({
        conversationId: id,
        role: "assistant",
        content: JAILBREAK_RESPONSE,
        sourcesJson: "[]",
        escalated: false,
      });

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");
      res.flushHeaders();
      res.write(`data: ${JSON.stringify({ content: JAILBREAK_RESPONSE })}\n\n`);
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
      return;
    }

    // Safety classifier (crisis escalation)
    const safetyCheck = classifySafety(content);

    await db.insert(messages).values({
      conversationId: id,
      role: "user",
      content,
      sourcesJson: "[]",
      escalated: false,
    });

    if (safetyCheck.triggered && safetyCheck.category) {
      const responseLanguage = language ?? conv.language ?? "en";
      const escalationText = buildEscalationMessage(safetyCheck.category, responseLanguage);

      await db.insert(messages).values({
        conversationId: id,
        role: "assistant",
        content: escalationText,
        sourcesJson: "[]",
        escalated: true,
      });

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");
      res.flushHeaders();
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

    // Buffer the full LLM response before sending anything to the client.
    // The output guard inspects the complete text — if unsafe content is
    // found the entire response is replaced with a safe fallback before
    // any tokens are emitted to the browser.
    const stream = await openai.chat.completions.create({
      model: "gpt-4o",
      max_completion_tokens: 8192,
      messages: [
        { role: "system", content: systemPrompt },
        ...chatHistory,
      ],
      stream: true,
    });

    let fullResponse = "";
    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) {
        fullResponse += delta;
      }
    }

    const guardResult = guardOutput(fullResponse);
    let finalContent: string;
    let outputGuarded = false;

    if (!guardResult.safe) {
      logAuditEvent("output_guard_triggered", req.path, ip);
      finalContent = OUTPUT_GUARD_FALLBACK;
      outputGuarded = true;
    } else {
      finalContent = fullResponse;
    }

    const sourcesMatch = finalContent.match(/Sources?:\s*([^\n]+)/i);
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
      content: finalContent,
      sourcesJson: JSON.stringify(enrichedSources),
      escalated: false,
    });

    // Stream the guard-approved content to the client in chunks
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    const CHUNK_SIZE = 200;
    for (let i = 0; i < finalContent.length; i += CHUNK_SIZE) {
      res.write(`data: ${JSON.stringify({ content: finalContent.slice(i, i + CHUNK_SIZE) })}\n\n`);
    }

    res.write(`data: ${JSON.stringify({ done: true, sources: enrichedSources, outputGuarded })}\n\n`);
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
