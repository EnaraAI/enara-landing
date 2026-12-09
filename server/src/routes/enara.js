import { Router } from "express";
import { randomUUID } from "node:crypto";
import { handleMessage } from "../conversation/orchestrator.js";
import { chatRequestSchema, retrieveRequestSchema, avatarSessionRequestSchema, avatarSessionEndSchema, validateBody } from "../middleware/validation.js";
import { requireAdmin } from "../middleware/adminAuth.js";
import { safeLog } from "../middleware/requestContext.js";
import { isAzureSpeechConfigured, issueAzureSpeechToken, buildSpeechPayload } from "../services/azureSpeechService.js";
import { isAnamConfigured, createAnamSession, AnamNotConfiguredError } from "../services/anamService.js";
import { LEADS_PAGE_HTML, LEADS_PAGE_SCRIPT } from "../admin/leadsPage.js";
import { env } from "../config/env.js";

const REFUSAL_MESSAGES = {
  LIVE_CALL_MONTHLY_LIMIT: "This month's live calls are all used up.",
  LIVE_CALL_DAILY_LIMIT: "Today's live calls are all used up.",
  LIVE_CALL_EMAIL_LIMIT: "This email has used today's live calls.",
  LIVE_CALL_IP_LIMIT: "This device has used today's live calls.",
  LIVE_CALL_BUSY: "The tutor is on another live call. Try again in a few minutes.",
};

export function createEnaraRouter({ getRetrievalEngine, rebuildKnowledgeBase, liveCallGate }) {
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
    const { email, org, language } = req.validatedBody;
    try {
      // Refuse before counting: an unconfigured provider must not eat a visitor's calls.
      if (!isAnamConfigured()) throw new AnamNotConfiguredError();

      const slot = liveCallGate.reserve({ email, ip: req.ip });
      if (!slot.ok) {
        safeLog(req, "live_call_refused", { errorCode: slot.code });
        return res.status(429).json({
          error: { code: slot.code, message: REFUSAL_MESSAGES[slot.code] },
          correlationId: req.correlationId,
        });
      }

      let session;
      try {
        session = await createAnamSession({ maxSessionLengthSeconds: env.liveCall.maxSeconds });
      } catch (err) {
        slot.release();
        throw err;
      }

      const lead = {
        ts: new Date().toISOString(),
        email,
        org,
        ipHash: liveCallGate.ipHash(req.ip),
        language,
        callNumberForEmailToday: slot.emailCount,
        correlationId: req.correlationId,
      };
      try {
        liveCallGate.recordLead(lead);
      } catch (err) {
        console.error(JSON.stringify({ correlationId: req.correlationId, event: "lead_write_failed", message: err.message }));
      }
      // The same line goes to stdout as a backup copy of the lead. Never the Anam token.
      console.log(JSON.stringify({ event: "live_call_lead", ...lead }));

      res.json({
        sessionToken: session.sessionToken,
        expiresAt: session.expiresAt,
        callId: slot.callId,
        maxCallSeconds: env.liveCall.maxSeconds,
        idleSeconds: env.liveCall.idleSeconds,
        correlationId: req.correlationId,
      });
    } catch (err) {
      next(err);
    }
  });

  // The browser reports the end of its call so the single live slot frees
  // up at once; otherwise it frees itself after the max call length.
  router.post("/avatar/session/end", validateBody(avatarSessionEndSchema), (req, res) => {
    liveCallGate.end(req.validatedBody.callId);
    res.status(204).end();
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

  router.get("/admin/leads", requireAdmin, (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit) || 500, 1), 5000);
    res.json({ leads: liveCallGate.readLeads({ limit }), usage: liveCallGate.stats(), correlationId: req.correlationId });
  });

  // Unlisted viewer for the leads above. The page itself holds no data: it
  // asks for the admin token, keeps it in a JS variable only, and sends it
  // as the x-admin-token header (never in the URL or in storage).
  router.get("/admin/leads/view", (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    res.type("html").send(LEADS_PAGE_HTML);
  });

  router.get("/admin/leads/view.js", (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.type("application/javascript").send(LEADS_PAGE_SCRIPT);
  });

  return router;
}
