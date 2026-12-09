import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { env } from "./config/env.js";
import { requestContext } from "./middleware/requestContext.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { createEnaraRouter } from "./routes/enara.js";
import { createRetrievalEngine } from "./retrieval/hybridRetrieval.js";
import { buildKnowledgeBase } from "./knowledge/buildKnowledgeBase.js";
import { createLiveCallGate } from "./services/liveCallGate.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let retrievalEngine = null;
// Memoized so concurrent requests during a cold start all await the same
// load instead of racing to parse the knowledge base multiple times.
let readyPromise = null;

async function loadRetrievalEngine() {
  const knowledgeBasePath = path.resolve(__dirname, "..", env.knowledgePath);
  const indexPath = path.resolve(__dirname, "..", env.indexPath);

  const [knowledgeBase, retrievalIndex] = await Promise.all([
    readFile(knowledgeBasePath, "utf-8").then(JSON.parse),
    readFile(indexPath, "utf-8").then(JSON.parse),
  ]);

  retrievalEngine = createRetrievalEngine({ knowledgeBase, retrievalIndex });
  console.log(`[enara] loaded knowledge base: ${knowledgeBase.recordCount} records (${knowledgeBase.translatedRecordCount} fully translated)`);
  return retrievalEngine;
}

async function rebuildKnowledgeBaseAndReload() {
  const docxPath =
    process.env.ENARA_KNOWLEDGE_SOURCE_DOCX || path.resolve(__dirname, "../../../ENARA_200_Questions_and_Answers.docx");
  const manualTranslationsPath = path.resolve(__dirname, "../data/translations/manual-translations.json");
  const outputDir = path.resolve(__dirname, "..", env.indexPath, "..");

  const result = await buildKnowledgeBase({ docxPath, manualTranslationsPath, outputDir });
  await loadRetrievalEngine();
  return result;
}

// Called before handling any request. On the long-running server (what
// production runs) this resolves once at startup; under the optional
// serverless wrapper it resolves on the first invocation instead.
export function ensureReady() {
  if (!readyPromise) readyPromise = loadRetrievalEngine();
  return readyPromise;
}

const serverRoot = path.resolve(__dirname, "..");
const liveCallGate = createLiveCallGate({
  countersPath: path.resolve(serverRoot, env.liveCall.countersPath),
  leadsPath: path.resolve(serverRoot, env.liveCall.leadsPath),
  monthlyCap: env.liveCall.monthlyCap,
  dailyCap: env.liveCall.dailyCap,
  perEmailCap: env.liveCall.perEmailCap,
  perIpCap: env.liveCall.perIpCap,
  // Anam allows one live session at a time; a call holds the slot until the
  // browser reports it ended, or at most its max length plus time to connect.
  busyHoldSeconds: env.liveCall.maxSeconds + 60,
  // Keys the IP/email hashes with an existing server secret (no new one);
  // rotating the admin token only resets that day's per-IP/email counts.
  hashKey: env.adminToken,
});

const app = express();
app.disable("x-powered-by");
// Behind Caddy: without this every visitor shares Caddy's IP, which would
// make the per-IP caps (and the chat rate limit) apply to everyone at once.
app.set("trust proxy", env.trustProxy);
app.use(helmet());
app.use(
  cors({
    origin: env.corsOrigins,
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type", "x-admin-token", "x-correlation-id"],
  })
);
app.use(express.json({ limit: "32kb" }));
app.use(requestContext);

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMITED", message: "Too many requests. Please slow down." } },
});

app.use("/api/enara/chat", chatLimiter);
app.use("/api/enara/retrieve", chatLimiter);
app.use(
  "/api/enara/avatar/session",
  rateLimit({ windowMs: 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false, message: { error: { code: "RATE_LIMITED", message: "Too many requests. Please slow down." } } })
);
app.use(
  "/api/enara/admin",
  rateLimit({ windowMs: 15 * 60 * 1000, limit: 60, standardHeaders: true, legacyHeaders: false, message: { error: { code: "RATE_LIMITED", message: "Too many requests. Please slow down." } } })
);

app.use(
  "/api/enara",
  createEnaraRouter({
    getRetrievalEngine: () => retrievalEngine,
    rebuildKnowledgeBase: rebuildKnowledgeBaseAndReload,
    liveCallGate,
  })
);

app.use(notFoundHandler);
app.use(errorHandler);

export { app };
