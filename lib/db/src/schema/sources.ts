import { integer, pgTable, serial, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const sources = pgTable("sources", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  organisation: text("organisation").notNull(),
  category: text("category").notNull(),
  type: text("type").notNull(),
  url: text("url").notNull(),
  tier: integer("tier").notNull().default(2),
  audience: text("audience").notNull().default("both"),
  status: text("status").notNull().default("active"),
  lastReviewed: text("last_reviewed").notNull().default("2025-01"),
});

export const insertSourceSchema = createInsertSchema(sources).omit({ id: true });
export type Source = typeof sources.$inferSelect;
export type InsertSource = z.infer<typeof insertSourceSchema>;
