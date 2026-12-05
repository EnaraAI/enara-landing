import { Router } from "express";
import { randomUUID } from "node:crypto";
import { handleMessage } from "../conversation/orchestrator.js";
import { chatRequestSchema, retrieveRequestSchema, avatarSessionRequestSchema, validateBody } from "../middleware/validation.js";
import { requireAdmin } from "../middleware/adminAuth.js";
import { safeLog } from "../middleware/requestContext.js";
import { isAzureSpeechConfigured, issueAzureSpeechToken, buildSpeechPayload } from "../services/azureSpeechService.js";
import { isAnamConfigured, createOrReuseAnamSession } from "../services/anamService.js";
import { env } from "../config/env.js";

export function createEnaraRouter({ getRetrievalEngine, rebuildKnowledgeBase }) {
  const router = Router();

  router.get("/health", (req, res) => {
    const engine = getRetrievalEngine();
    res.json({
      status: "ok",
      knowledgeRecordCount: engine ? engine.recordsById.size : 0,
      providers: {
        azureSpeech: isAzureSpeechConfigured() ? "configured" : "not_configured",
        anam: isAnamConfigured() ? "configured" : "not_configured",
      },
      correlationId: req.correlationId,
    });
  });

  router.post("/chat", validateBody(chatRequestSchema), (req, res) => {
    const { message, conversationId, responseMode, preferredLanguage } = req.validatedBody;
    const engine = getRetrievalEngine();
    if (!engine) {
      return res.status(503).json({ error: { code: "KNOWLEDGE_NOT_LOADED", message: "Knowledge base is not loaded yet." }, correlationId: req.correlationId });
    }

    const resolvedConversationId = conversationId || randomUUID();
    const result = handleMessage({
      message,
      conversationId: resolvedConversationId,
      retrievalEngine: engine,
      topK: env.ragTopK,
      preferredLanguage,
    });

    // Attach the actual Azure voice name here so the client never has to
    // duplicate the locale-to-voice mapping — it just plays what it's given.
    // Without Azure the client speaks result.speech.text with the avatar's own
    // voice; sending no Azure voice name saves a failing token request per answer.
    result.speech = responseMode === "text" || !result.speech
      ? null
      : isAzureSpeechConfigured()
        ? buildSpeechPayload(result.speech.text, result.speech.language)
        : { text: result.speech.text, language: result.speech.language };

    safeLog(req, "chat_handled", { confidenceLevel: result.confidenceLevel, hasKnowledgeId: Boolean(result.knowledgeId) });
    res.json({ ...result, conversationId: resolvedConversationId });
  });

  router.post("/retrieve", validateBody(retrieveRequestSchema), (req, res) => {
    const { message, topK } = req.validatedBody;
    const engine = getRetrievalEngine();
    if (!engine) {
      return res.status(503).json({ error: { code: "KNOWLEDGE_NOT_LOADED", message: "Knowledge base is not loaded yet." }, correlationId: req.correlationId });
    }
    // Internal scores are intentionally exposed here (this is the raw
    // retrieval endpoint for debugging/evaluation) but NEVER via /chat.
    const results = engine.scoreQuery(message, { topK: topK || env.ragTopK });
    res.json({ results, correlationId: req.correlationId });
  });

  router.post("/avatar/session", validateBody(avatarSessionRequestSchema), async (req, res, next) => {
    try {
      const session = await createOrReuseAnamSession(req.validatedBody.clientSessionId);
      res.json({ sessionToken: session.sessionToken, expiresAt: session.expiresAt, correlationId: req.correlationId });
    } catch (err) {
      next(err);
    }
  });

  router.post("/speech/token", async (req, res, next) => {
    try {
      const { token, region, expiresInSeconds } = await issueAzureSpeechToken();
      res.json({ token, region, expiresInSeconds, correlationId: req.correlationId });
    } catch (err) {
      next(err);
    }
  });

  router.post("/admin/knowledge/rebuild", requireAdmin, async (req, res, next) => {
    try {
      const result = await rebuildKnowledgeBase();
      safeLog(req, "knowledge_rebuild", { recordCount: result.knowledgeBase.recordCount });
      res.json({
        recordCount: result.knowledgeBase.recordCount,
        translatedRecordCount: result.knowledgeBase.translatedRecordCount,
        sourceIssues: result.validation.issues.length,
        correlationId: req.correlationId,
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
