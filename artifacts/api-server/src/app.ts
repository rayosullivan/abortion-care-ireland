import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import rateLimit from "express-rate-limit";
import router from "./routes/index.js";
import { logger } from "./lib/logger.js";
import { logAuditEvent } from "./lib/audit-log.js";

const ALLOWED_ORIGINS = buildAllowedOrigins();

function buildAllowedOrigins(): (string | RegExp)[] {
  const origins: (string | RegExp)[] = [
    /^https?:\/\/localhost(:\d+)?$/,
    /^https?:\/\/127\.0\.0\.1(:\d+)?$/,
    /\.replit\.dev$/,
    /\.repl\.co$/,
    /\.replit\.app$/,
  ];
  const extra = process.env["ALLOWED_ORIGIN"];
  if (extra) origins.push(extra);
  return origins;
}

function isAllowed(origin: string | undefined): boolean {
  if (!origin) return true;
  return ALLOWED_ORIGINS.some((pattern) =>
    pattern instanceof RegExp ? pattern.test(origin) : pattern === origin
  );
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
        callback(new Error(`Origin ${origin} not allowed`));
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
