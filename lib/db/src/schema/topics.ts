import { pgTable, serial, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const topics = pgTable("topics", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  content: text("content").notNull().default(""),
  icon: text("icon").notNull().default("BookOpen"),
  category: text("category").notNull(),
  sourcesJson: text("sources_json").default("[]"),
  lastReviewed: text("last_reviewed").notNull().default("2025-01"),
  lang: text("lang").notNull().default("en"),
});

export const insertTopicSchema = createInsertSchema(topics).omit({ id: true });
export type Topic = typeof topics.$inferSelect;
export type InsertTopic = z.infer<typeof insertTopicSchema>;
