import { Router, type IRouter } from "express";
import rateLimit from "express-rate-limit";
import { openai } from "@workspace/integrations-openai-ai-server";
import { classifySafety, buildEscalationMessage, getEmergencyContacts } from "../lib/safety-classifier.js";
import { buildSystemPrompt } from "../lib/system-prompts.js";
import { detectJailbreak, classifyAdversarialIntent, JAILBREAK_RESPONSE } from "../lib/jailbreak-detector.js";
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
    logAuditEvent("rate_limit_exceeded", "/api/chat", ip);
    res.status(429).json({
      error:
        "You have sent too many messages. Please wait a minute before trying again. If you need immediate help, call My Options on 1800 828 010.",
    });
  },
});

router.post("/chat", chatLimiter, async (req, res) => {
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

  if (message.length > MAX_INPUT_CHARS) {
    const ip = req.ip ?? req.socket?.remoteAddress ?? "unknown";
    logAuditEvent("input_too_long", "/api/chat", ip);
    res.status(400).json({
      error: `Message is too long. Please keep your question under ${MAX_INPUT_CHARS} characters.`,
    });
    return;
  }

  const ip = req.ip ?? req.socket?.remoteAddress ?? "unknown";

  const patternResult = detectJailbreak(message);
  if (patternResult.detected && patternResult.category) {
    logAuditEvent(patternResult.category, "/api/chat", ip);
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();
    res.write(`data: ${JSON.stringify({ content: JAILBREAK_RESPONSE })}\n\n`);
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
    return;
  }

  const semanticResult = await classifyAdversarialIntent(message);
  if (semanticResult.detected && semanticResult.category) {
    logAuditEvent(semanticResult.category, "/api/chat", ip);
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();
    res.write(`data: ${JSON.stringify({ content: JAILBREAK_RESPONSE })}\n\n`);
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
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
    // Buffer the full LLM response before sending anything to the client.
    // This lets the output guard inspect the complete text and replace it
    // entirely if unsafe content is found — no partial model tokens escape.
    const stream = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "system", content: systemPrompt }, ...conversationHistory],
      max_completion_tokens: 800,
      stream: true,
    });

    let fullResponse = "";
    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        fullResponse += content;
      }
    }

    const guardResult = guardOutput(fullResponse);
    let finalContent: string;

    if (!guardResult.safe) {
      logAuditEvent("output_guard_triggered", "/api/chat", ip);
      finalContent = OUTPUT_GUARD_FALLBACK;
    } else {
      finalContent = fullResponse;
    }

    // Now stream the (guard-approved) content to the client.
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    // Emit in ~200-char chunks to preserve the streaming UX.
    const CHUNK_SIZE = 200;
    for (let i = 0; i < finalContent.length; i += CHUNK_SIZE) {
      res.write(`data: ${JSON.stringify({ content: finalContent.slice(i, i + CHUNK_SIZE) })}\n\n`);
    }

    res.write(`data: ${JSON.stringify({ done: true, outputGuarded: !guardResult.safe })}\n\n`);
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
