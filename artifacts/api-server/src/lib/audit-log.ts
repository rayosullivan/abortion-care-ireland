import { createHash } from "crypto";
import { db, auditLog } from "@workspace/db";
import { desc } from "drizzle-orm";

export type AuditCategory =
  | "jailbreak_persona_swap"
  | "jailbreak_instruction_override"
  | "jailbreak_ideology_injection"
  | "jailbreak_semantic"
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

function hashIp(ip: string): string {
  return createHash("sha256").update(ip + "aci-salt-2024").digest("hex").slice(0, 12);
}

export function logAuditEvent(category: AuditCategory, route: string, ip: string): void {
  db.insert(auditLog)
    .values({
      category,
      route,
      ipHash: hashIp(ip || "unknown"),
    })
    .execute()
    .catch((err) => {
      console.error("[audit-log] Failed to persist audit event:", err);
    });
}

export async function getAuditLog(limit = 100, offset = 0): Promise<AuditEvent[]> {
  const rows = await db
    .select()
    .from(auditLog)
    .orderBy(desc(auditLog.id))
    .limit(limit)
    .offset(offset);

  return rows.map((r) => ({
    id: r.id,
    timestamp: r.timestamp instanceof Date ? r.timestamp.toISOString() : String(r.timestamp),
    category: r.category as AuditCategory,
    route: r.route,
    ipHash: r.ipHash,
  }));
}
