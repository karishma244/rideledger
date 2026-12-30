import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { catalog, estimate } from "./pricing.js";
import { authenticate, authRouter, requireUser } from "./auth.js";
import { savedRouter, sharedEstimate } from "./saved.js";
import { marketInfo, marketPredict } from "./market.js";
import { rateLimit } from "express-rate-limit";
import { comparableListings } from "./comparables.js";
import { db } from "./database.js";

const app = express();
app.disable("x-powered-by");
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);
app.use((_req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "DENY",
  });
  next();
});
app.use("/api", (_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
app.use(express.json({ limit: "16kb" }));
app.use("/api", (req, res, next) => {
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    const origin = req.get("origin");
    const allowed = (
      process.env.APP_ORIGIN ||
      process.env.RENDER_EXTERNAL_URL ||
      `${req.protocol}://${req.get("host")}`
    ).replace(/\/$/, "");
    if (
      (origin && origin !== allowed) ||
      req.get("sec-fetch-site") === "cross-site"
    )
      return res.status(403).json({ error: "Cross-site request rejected." });
  }
  next();
});
app.use(
  "/api",
  rateLimit({
    windowMs: 60000,
    limit: process.env.NODE_ENV === "test" ? 1000 : 120,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { error: "Too many requests. Please wait a minute." },
  }),
);
app.use(authenticate);
app.get("/api/health", async (_req, res) => {
  try {
    await db.prepare("SELECT 1 AS ready").get();
    res.json({ status: "ok", modelVersion: "1.0.0" });
  } catch {
    res.status(503).json({ status: "unavailable" });
  }
});
app.get("/api/catalog", requireUser, (_req, res) =>
  res.json({ bikes: catalog, currentYear: new Date().getFullYear() }),
);
app.use("/api/auth", authRouter);
app.use("/api/saved", savedRouter);
app.get("/api/shared/:token", sharedEstimate);
app.get("/api/market", requireUser, (_req, res) => res.json(marketInfo()));
app.post("/api/comparables", requireUser, (req, res) => {
  try {
    res.json(comparableListings(req.body));
  } catch (error) {
    if (error.issues)
      return res
        .status(422)
        .json({ error: "Invalid comparable-listing inputs." });
    console.error(error);
    res.status(503).json({
      error:
        "Source observations are unavailable. Your rule-based valuation is unaffected.",
    });
  }
});
app.post("/api/market/predict", requireUser, (req, res) => {
  try {
    res.json(marketPredict(req.body));
  } catch (error) {
    if (error.issues)
      return res
        .status(422)
        .json({ error: error.issues.map((i) => i.message).join(" ") });
    res.status(422).json({ error: error.message });
  }
});
app.post("/api/estimates", requireUser, (req, res) => {
  try {
    res.json(estimate(req.body));
  } catch (error) {
    if (error.issues)
      return res.status(422).json({
        error: "Please check your bike details.",
        fields: error.issues.map((i) => ({
          field: i.path.join("."),
          message: i.message,
        })),
      });
    console.error(error);
    res
      .status(500)
      .json({ error: "Unable to calculate an estimate. Please try again." });
  }
});
app.use("/api", (_req, res) =>
  res.status(404).json({ error: "API route not found." }),
);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
app.use(express.static(path.join(root, "dist")));
app.get("*", (_req, res) =>
  res.sendFile(path.join(root, "dist", "index.html")),
);
app.use((error, _req, res, _next) => {
  if (error.type === "entity.too.large")
    return res.status(413).json({ error: "Request body too large." });
  if (error instanceof SyntaxError && error.status === 400)
    return res.status(400).json({ error: "Invalid JSON request." });
  console.error(error);
  res
    .status(500)
    .json({ error: "An unexpected error occurred. Please try again." });
});
const port = Number(process.env.PORT) || 4783;
app.listen(port, "0.0.0.0", () =>
  console.log(`RideLedger is running at http://localhost:${port}`),
);
