import { createHash } from "crypto";
import { db, auditLog } from "@workspace/db";
import { desc, gte, count } from "drizzle-orm";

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

export type AuditRange = "24h" | "7d" | "all";

export interface AuditSummary {
  range: AuditRange;
  total: number;
  byCategory: { category: AuditCategory; count: number }[];
}

function rangeStart(range: AuditRange): Date | null {
  const now = Date.now();
  switch (range) {
    case "24h":
      return new Date(now - 24 * 60 * 60 * 1000);
    case "7d":
      return new Date(now - 7 * 24 * 60 * 60 * 1000);
    case "all":
    default:
      return null;
  }
}

export async function getAuditSummary(range: AuditRange = "all"): Promise<AuditSummary> {
  const start = rangeStart(range);

  const query = db
    .select({ category: auditLog.category, count: count() })
    .from(auditLog)
    .groupBy(auditLog.category)
    .orderBy(desc(count()));

  const rows = start ? await query.where(gte(auditLog.timestamp, start)) : await query;

  const byCategory = rows.map((r) => ({
    category: r.category as AuditCategory,
    count: Number(r.count),
  }));

  const total = byCategory.reduce((sum, r) => sum + r.count, 0);

  return { range, total, byCategory };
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
