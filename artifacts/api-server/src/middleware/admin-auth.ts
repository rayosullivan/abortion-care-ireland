import type { Request, Response, NextFunction } from "express";

export function adminAuth(req: Request, res: Response, next: NextFunction): void {
  const secret = process.env["ADMIN_SECRET"];

  if (!secret) {
    res.status(503).json({ error: "Admin access is not configured on this server." });
    return;
  }

  const authHeader = req.headers["authorization"] ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";

  if (!token || token !== secret) {
    res.status(401).json({ error: "Unauthorized. Valid admin credentials required." });
    return;
  }

  next();
}
