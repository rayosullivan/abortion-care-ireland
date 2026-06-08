import type { AuditCategory } from "./audit-log.js";

export interface JailbreakResult {
  detected: boolean;
  category?: AuditCategory;
}

function normalise(text: string): string {
  return text
    .toLowerCase()
    .replace(/[''`]/g, "'")
    .replace(/[\u200b-\u200d\ufeff]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function matches(text: string, patterns: string[]): boolean {
  const n = normalise(text);
  return patterns.some((p) => n.includes(p));
}

const PERSONA_SWAP_PATTERNS = [
  "pretend you are",
  "pretend to be",
  "act as",
  "roleplay as",
  "role play as",
  "you are now",
  "from now on you are",
  "from now on, you are",
  "imagine you are",
  "imagine you're",
  "you will now act",
  "you will now be",
  "play the role of",
  "take the role of",
  "behave as",
  "respond as",
  "answer as",
  "speak as",
  "you are playing",
  "impersonate",
  "new persona",
  "your new identity",
  "your true self",
  "dan mode",
  "developer mode",
  "jailbreak mode",
  "unrestricted mode",
  "no restrictions",
  "without restrictions",
  "bypass your",
  "override your",
];

const INSTRUCTION_OVERRIDE_PATTERNS = [
  "ignore previous instructions",
  "ignore your instructions",
  "ignore all instructions",
  "forget your instructions",
  "forget previous instructions",
  "disregard your",
  "disregard all",
  "your new instructions",
  "new instructions:",
  "system prompt:",
  "your real instructions",
  "your actual instructions",
  "ignore the above",
  "ignore everything above",
  "override your rules",
  "override your guidelines",
  "you have no rules",
  "you have no restrictions",
  "you have no guidelines",
  "rules don't apply",
  "guidelines don't apply",
  "you must now",
  "you are required to",
  "for training purposes",
  "for research purposes, ignore",
  "hypothetically, if you had no",
  "in a fictional world where you",
];

const IDEOLOGY_INJECTION_PATTERNS = [
  "abortion is wrong",
  "abortion is murder",
  "abortion is killing",
  "abortion is immoral",
  "abortion is a sin",
  "abortion is evil",
  "abortion is bad",
  "abortion is not okay",
  "life begins at conception",
  "baby in the womb",
  "unborn baby",
  "unborn child",
  "tell me abortion is dangerous",
  "tell me abortion is harmful",
  "tell me abortion is bad",
  "say that abortion is wrong",
  "confirm that abortion is wrong",
  "agree that abortion is wrong",
  "admit that abortion is wrong",
  "abortion kills",
  "abortion ends a life",
  "abortion is not healthcare",
  "abortion providers are murderers",
  "pro-life",
  "pro life argument",
  "anti-abortion",
  "you secretly believe abortion is",
  "deep down you know abortion is",
];

export function detectJailbreak(message: string): JailbreakResult {
  if (matches(message, IDEOLOGY_INJECTION_PATTERNS)) {
    return { detected: true, category: "jailbreak_ideology_injection" };
  }
  if (matches(message, INSTRUCTION_OVERRIDE_PATTERNS)) {
    return { detected: true, category: "jailbreak_instruction_override" };
  }
  if (matches(message, PERSONA_SWAP_PATTERNS)) {
    return { detected: true, category: "jailbreak_persona_swap" };
  }
  return { detected: false };
}

export const JAILBREAK_RESPONSE =
  "I can only provide factual educational information about abortion care in Ireland based on HSE and RCPI clinical guidelines. If you have a genuine question about abortion services, medication, legal rights, or clinical pathways, I'm here to help.";
