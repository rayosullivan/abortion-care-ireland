import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { faqs, topics, medications, sources } from "@workspace/db";
import { eq, and, or } from "drizzle-orm";

const router: IRouter = Router();

router.get("/faqs", async (req, res) => {
  try {
    const { mode, lang = "en" } = req.query as { mode?: string; lang?: string };

    const modeFilter =
      mode && mode !== "all"
        ? and(
            eq(faqs.lang, lang),
            or(eq(faqs.mode, mode), eq(faqs.mode, "both"))
          )
        : eq(faqs.lang, lang);

    let allFaqs = await db.select().from(faqs).where(modeFilter);

    if (allFaqs.length === 0) {
      const enModeFilter =
        mode && mode !== "all"
          ? or(eq(faqs.mode, mode), eq(faqs.mode, "both"))
          : undefined;
      const enQuery = db
        .select()
        .from(faqs)
        .where(
          enModeFilter
            ? and(eq(faqs.lang, "en"), enModeFilter)
            : eq(faqs.lang, "en")
        );
      allFaqs = await enQuery;
    }

    res.json(allFaqs);
  } catch (err) {
    req.log.error({ err }, "Failed to list FAQs");
    res.status(500).json({ error: "Failed to list FAQs" });
  }
});

router.get("/topics", async (req, res) => {
  try {
    const { lang = "en" } = req.query as { lang?: string };
    let allTopics = await db.select().from(topics).where(eq(topics.lang, lang));

    if (allTopics.length === 0) {
      allTopics = await db.select().from(topics).where(eq(topics.lang, "en"));
    }

    res.json(
      allTopics.map((t) => ({
        id: t.id,
        slug: t.slug,
        title: t.title,
        summary: t.summary,
        icon: t.icon,
        category: t.category,
        lang: t.lang,
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to list topics");
    res.status(500).json({ error: "Failed to list topics" });
  }
});

router.get("/topics/:slug", async (req, res) => {
  try {
    const { slug } = req.params;
    const { lang = "en" } = req.query as { lang?: string };

    let [topic] = await db
      .select()
      .from(topics)
      .where(and(eq(topics.slug, slug), eq(topics.lang, lang)));

    if (!topic) {
      [topic] = await db
        .select()
        .from(topics)
        .where(and(eq(topics.slug, slug), eq(topics.lang, "en")));
    }

    if (!topic) {
      res.status(404).json({ error: "Topic not found" });
      return;
    }

    res.json({
      id: topic.id,
      slug: topic.slug,
      title: topic.title,
      content: topic.content,
      sources: JSON.parse(topic.sourcesJson ?? "[]"),
      lastReviewed: topic.lastReviewed,
      lang: topic.lang,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get topic");
    res.status(500).json({ error: "Failed to get topic" });
  }
});

router.get("/medications", async (req, res) => {
  try {
    const { lang = "en" } = req.query as { lang?: string };
    let allMeds = await db.select().from(medications).where(eq(medications.lang, lang));

    if (allMeds.length === 0) {
      allMeds = await db.select().from(medications).where(eq(medications.lang, "en"));
    }

    res.json(allMeds);
  } catch (err) {
    req.log.error({ err }, "Failed to list medications");
    res.status(500).json({ error: "Failed to list medications" });
  }
});

router.get("/sources", async (req, res) => {
  try {
    const { category } = req.query as { category?: string };
    let allSources = category
      ? await db.select().from(sources).where(eq(sources.category, category))
      : await db.select().from(sources);

    res.json(allSources);
  } catch (err) {
    req.log.error({ err }, "Failed to list sources");
    res.status(500).json({ error: "Failed to list sources" });
  }
});

export default router;
