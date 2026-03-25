import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const safetyEvents = pgTable("safety_events", {
  id: serial("id").primaryKey(),
  category: text("category").notNull(),
  lang: text("lang").default("en"),
  sessionId: text("session_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertSafetyEventSchema = createInsertSchema(safetyEvents).omit({
  id: true,
  createdAt: true,
});
export type SafetyEvent = typeof safetyEvents.$inferSelect;
export type InsertSafetyEvent = z.infer<typeof insertSafetyEventSchema>;
