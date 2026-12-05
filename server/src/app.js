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

// Called before handling any request. On a long-running local server this
// resolves once at startup; on a serverless cold start it resolves on the
// first invocation and is a no-op (already-resolved promise) afterward.
export function ensureReady() {
  if (!readyPromise) readyPromise = loadRetrievalEngine();
  return readyPromise;
}

const app = express();
app.disable("x-powered-by");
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
  "/api/enara",
  createEnaraRouter({
    getRetrievalEngine: () => retrievalEngine,
    rebuildKnowledgeBase: rebuildKnowledgeBaseAndReload,
  })
);

app.use(notFoundHandler);
app.use(errorHandler);

export { app };
