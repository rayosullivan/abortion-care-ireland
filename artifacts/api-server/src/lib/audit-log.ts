import { createHash } from "crypto";

export type AuditCategory =
  | "jailbreak_persona_swap"
  | "jailbreak_instruction_override"
  | "jailbreak_ideology_injection"
  | "output_guard_triggered"
  | "rate_limit_exceeded"
  | "admin_auth_failed"
  | "input_too_long";

export interface AuditEvent {
  id: number;
  timestamp: string;
  category: AuditCategory;
  route: string;
  ipHash: string;
}

const RING_SIZE = 500;
const ring: AuditEvent[] = [];
let counter = 0;

function hashIp(ip: string): string {
  return createHash("sha256").update(ip + "aci-salt-2024").digest("hex").slice(0, 12);
}

export function logAuditEvent(category: AuditCategory, route: string, ip: string): void {
  counter++;
  const event: AuditEvent = {
    id: counter,
    timestamp: new Date().toISOString(),
    category,
    route,
    ipHash: hashIp(ip || "unknown"),
  };
  if (ring.length < RING_SIZE) {
    ring.push(event);
  } else {
    ring[counter % RING_SIZE] = event;
  }
}

export function getAuditLog(limit = 100): AuditEvent[] {
  return [...ring]
    .filter(Boolean)
    .sort((a, b) => b.id - a.id)
    .slice(0, limit);
}
