import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { sources } from "@workspace/db";

const router: IRouter = Router();

router.get("/admin/sources", async (req, res) => {
  try {
    const all = await db.select().from(sources);
    res.json(all);
  } catch (err) {
    req.log.error({ err }, "Failed to list admin sources");
    res.status(500).json({ error: "Failed to list sources" });
  }
});

router.post("/admin/sources", async (req, res) => {
  try {
    const { title, organisation, category, type, url, tier, audience } = req.body as {
      title: string;
      organisation: string;
      category: string;
      type: string;
      url: string;
      tier: number;
      audience: string;
    };

    const [created] = await db
      .insert(sources)
      .values({
        title,
        organisation,
        category,
        type,
        url,
        tier: tier ?? 2,
        audience: audience ?? "both",
        status: "active",
        lastReviewed: new Date().toISOString().slice(0, 7),
      })
      .returning();

    res.status(201).json(created);
  } catch (err) {
    req.log.error({ err }, "Failed to create source");
    res.status(500).json({ error: "Failed to create source" });
  }
});

export default router;
