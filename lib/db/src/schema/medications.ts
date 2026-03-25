import { pgTable, serial, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const medications = pgTable("medications", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  genericName: text("generic_name").notNull(),
  what: text("what").notNull(),
  howItWorks: text("how_it_works").notNull(),
  expectedEffects: text("expected_effects").notNull(),
  sideEffects: text("side_effects").notNull(),
  interactions: text("interactions").notNull(),
  warnings: text("warnings").notNull(),
  whenToSeekHelp: text("when_to_seek_help").notNull(),
  lang: text("lang").notNull().default("en"),
});

export const insertMedicationSchema = createInsertSchema(medications).omit({ id: true });
export type Medication = typeof medications.$inferSelect;
export type InsertMedication = z.infer<typeof insertMedicationSchema>;
