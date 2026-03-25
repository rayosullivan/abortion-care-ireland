import { pgTable, serial, text, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const redFlagPathways = pgTable("red_flag_pathways", {
  id: serial("id").primaryKey(),
  symptomKey: text("symptom_key").notNull().unique(),
  urgencyLevel: text("urgency_level").notNull(),
  recommendedAction: text("recommended_action").notNull(),
  callEmergencyServices: boolean("call_emergency_services").notNull().default(false),
  contactGpToday: boolean("contact_gp_today").notNull().default(false),
  applicableProcedures: text("applicable_procedures").array().notNull().default([]),
  clinicalNoteEn: text("clinical_note_en"),
  displayOrder: integer("display_order").notNull().default(0),
  lang: text("lang").notNull().default("en"),
});

export const insertRedFlagPathwaySchema = createInsertSchema(redFlagPathways).omit({ id: true });

export type RedFlagPathway = typeof redFlagPathways.$inferSelect;
export type InsertRedFlagPathway = z.infer<typeof insertRedFlagPathwaySchema>;
