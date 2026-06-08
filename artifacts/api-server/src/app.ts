import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import rateLimit from "express-rate-limit";
import router from "./routes/index.js";
import { logger } from "./lib/logger.js";
import { logAuditEvent } from "./lib/audit-log.js";

function buildAllowedOrigins(): string[] {
  const origins: string[] = [
    "http://localhost",
    "http://127.0.0.1",
  ];

  const devDomain = process.env["REPLIT_DEV_DOMAIN"];
  if (devDomain) {
    origins.push(`https://${devDomain}`);
  }

  const prodDomain = process.env["REPLIT_DOMAINS"];
  if (prodDomain) {
    for (const d of prodDomain.split(",")) {
      const trimmed = d.trim();
      if (trimmed) origins.push(`https://${trimmed}`);
    }
  }

  const extra = process.env["ALLOWED_ORIGIN"];
  if (extra) origins.push(extra);

  return origins;
}

const ALLOWED_ORIGINS = buildAllowedOrigins();

function isAllowed(origin: string | undefined): boolean {
  if (!origin) return true;
  if (ALLOWED_ORIGINS.includes(origin)) return true;
  try {
    const url = new URL(origin);
    if (url.hostname === "localhost" || url.hostname === "127.0.0.1") return true;
  } catch {
  }
  return false;
}

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (isAllowed(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`Origin ${origin} not allowed by CORS policy`));
      }
    },
    credentials: true,
  }),
);

app.use(express.json({ limit: "50kb" }));
app.use(express.urlencoded({ extended: true, limit: "50kb" }));

const globalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler(req, res) {
    const ip = req.ip ?? req.socket?.remoteAddress ?? "unknown";
    logAuditEvent("rate_limit_exceeded", req.path, ip);
    res.status(429).json({
      error: "Too many requests. Please wait a moment before trying again.",
    });
  },
});

app.use(globalLimiter);

app.use("/api", router);

export default app;
