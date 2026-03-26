import { db } from "@workspace/db";
import { faqs, medications, topics } from "@workspace/db";
import { count } from "drizzle-orm";
import { execSync } from "child_process";
import { logger } from "./logger.js";

export async function bootstrapDatabase(): Promise<void> {
  try {
    const [faqCount] = await db.select({ n: count() }).from(faqs);
    const [medCount] = await db.select({ n: count() }).from(medications);
    const [topicCount] = await db.select({ n: count() }).from(topics);
    if ((faqCount?.n ?? 0) > 0 && (medCount?.n ?? 0) > 0 && (topicCount?.n ?? 0) > 0) {
      logger.info({ faqs: faqCount?.n, medications: medCount?.n, topics: topicCount?.n }, "Database already seeded, skipping auto-seed");
      return;
    }

    logger.info("Database appears empty — running auto-seed...");

    execSync("pnpm --filter @workspace/scripts run seed", {
      stdio: "inherit",
      cwd: process.cwd(),
    });

    logger.info("Auto-seed complete");
  } catch (err) {
    logger.error(
      { err },
      "Auto-seed failed — app will start but content may be empty. Run manually: pnpm run db:seed"
    );
  }
}
