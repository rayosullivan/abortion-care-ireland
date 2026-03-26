import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { classifySafety, buildEscalationMessage, getEmergencyContacts } from "../lib/safety-classifier.js";
import { buildSystemPrompt } from "../lib/system-prompts.js";

const router: IRouter = Router();

router.post("/chat", async (req, res) => {
  const { message, mode = "patient", language = "en", history = [] } = req.body as {
    message: string;
    mode: string;
    language: string;
    history: Array<{ role: "user" | "assistant"; content: string }>;
  };

  if (!message || typeof message !== "string" || message.trim().length === 0) {
    res.status(400).json({ error: "message is required" });
    return;
  }

  const safetyResult = classifySafety(message);
  if (safetyResult.triggered && safetyResult.category) {
    const escalationMsg = buildEscalationMessage(safetyResult.category, language);
    const emergencyContacts = getEmergencyContacts(language);
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();
    res.write(
      `data: ${JSON.stringify({
        content: escalationMsg,
        escalated: true,
        category: safetyResult.category,
        emergencyContacts,
      })}\n\n`
    );
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
    return;
  }

  const systemPrompt = buildSystemPrompt(mode as "patient" | "clinician", language);

  const conversationHistory = history.map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  conversationHistory.push({ role: "user", content: message });

  try {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    const stream = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "system", content: systemPrompt }, ...conversationHistory],
      max_completion_tokens: 800,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    req.log.error({ err }, "POST /api/chat stream error");
    if (!res.headersSent) {
      res.status(500).json({ error: "Failed to stream chat response" });
    } else {
      res.write(`data: ${JSON.stringify({ error: "Stream error" })}\n\n`);
      res.end();
    }
  }
});

export default router;
