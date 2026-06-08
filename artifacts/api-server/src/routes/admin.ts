import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { sources } from "@workspace/db";
import { adminAuth } from "../middleware/admin-auth.js";
import { getAuditLog, getAuditSummary, type AuditRange } from "../lib/audit-log.js";

const router: IRouter = Router();

router.get("/admin/sources", adminAuth, async (req, res) => {
  try {
    const all = await db.select().from(sources);
    res.json(all);
  } catch (err) {
    req.log.error({ err }, "Failed to list admin sources");
    res.status(500).json({ error: "Failed to list sources" });
  }
});

router.post("/admin/sources", adminAuth, async (req, res) => {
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

router.get("/admin/audit-log/summary", adminAuth, async (req, res) => {
  try {
    const rangeParam = String(req.query["range"] ?? "all");
    const range: AuditRange =
      rangeParam === "24h" || rangeParam === "7d" ? rangeParam : "all";
    const summary = await getAuditSummary(range);
    res.json(summary);
  } catch (err) {
    req.log.error({ err }, "Failed to fetch audit log summary");
    res.status(500).json({ error: "Failed to fetch audit log summary" });
  }
});

router.get("/admin/audit-log", adminAuth, async (req, res) => {
  try {
    const limit = Math.min(500, Number(req.query["limit"] ?? 100));
    const offset = Math.max(0, Number(req.query["offset"] ?? 0));
    const events = await getAuditLog(limit, offset);
    res.json(events);
  } catch (err) {
    req.log.error({ err }, "Failed to fetch audit log");
    res.status(500).json({ error: "Failed to fetch audit log" });
  }
});

export default router;
