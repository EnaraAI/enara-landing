import { detectLanguage } from "../nlp/detect.js";
import { detectConversationIntent } from "./intents.js";
import { classifyConfidence } from "../retrieval/confidence.js";
import { getOrCreateConversation, updateConversation } from "./state.js";
import { variantKeyFor, azureLocaleFor } from "./languageMap.js";
import {
  FALLBACK,
  CLARIFICATION_INTRO,
  GREETING,
  THANKS_REPLY,
  GOODBYE,
  HELP,
  NO_PREVIOUS_ANSWER,
  templateFor,
} from "./templates.js";

function answerVariant(record, variantKey) {
  return record.versions[variantKey] || record.versions.en;
}

function speechPayloadFor(record, variantKey) {
  // Arabizi and code-switch have no native TTS voice; both read the
  // ar_eg (Arabic-script) stored variant aloud instead of the visible
  // Arabizi/mixed transcript. English reads its own variant.
  const speechVariantKey = variantKey === "en" ? "en" : "ar_eg";
  const speechSource = record.versions[speechVariantKey] || record.versions.en;
  return {
    language: azureLocaleFor(variantKey),
    text: speechSource.answer,
  };
}

function buildKnowledgeAnswer(record, variantKey, confidenceLevel) {
  const variant = answerVariant(record, variantKey);
  return {
    knowledgeId: record.id,
    answer: variant.answer,
    detectedVariant: variantKey,
    confidenceLevel,
    suggestedQuestions: [],
    sources: [{ source: record.source, questionNumber: record.questionNumber, knowledgeId: record.id }],
    speech: speechPayloadFor(record, variantKey),
  };
}

function relatedQuestions(recordsById, results) {
  return results.slice(0, 3).map((r) => {
    const record = recordsById.get(r.knowledgeId);
    return { knowledgeId: r.knowledgeId, question: record.versions.en.question };
  });
}

/**
 * The full deterministic pipeline: conversation-management intents are
 * checked first (repeat, language switch, greeting, ...); anything left
 * goes to hybrid retrieval + confidence classification. No branch here
 * ever calls a generative model — every returned string is either a
 * stored knowledge-base answer variant or a static template.
 */
export function handleMessage({ message, conversationId, retrievalEngine, topK, preferredLanguage }) {
  const state = getOrCreateConversation(conversationId);
  const detection = detectLanguage(message);
  // An explicit user language choice always wins over auto-detection from
  // the message text — detection only decides the variant when the caller
  // asked for "auto" (or omitted the field).
  const variantKey =
    preferredLanguage && preferredLanguage !== "auto" ? preferredLanguage : variantKeyFor(detection);
  const intent = detectConversationIntent(message);

  if (intent === "greeting") {
    updateConversation(conversationId, { lastIntent: intent, lastLanguage: variantKey });
    return textResponse(templateFor(GREETING, variantKey), "high", detection, intent);
  }
  if (intent === "thanks") {
    updateConversation(conversationId, { lastIntent: intent, lastLanguage: variantKey });
    return textResponse(templateFor(THANKS_REPLY, variantKey), "high", detection, intent);
  }
  if (intent === "goodbye") {
    updateConversation(conversationId, { lastIntent: intent, lastLanguage: variantKey });
    return textResponse(templateFor(GOODBYE, variantKey), "high", detection, intent);
  }
  if (intent === "help") {
    updateConversation(conversationId, { lastIntent: intent, lastLanguage: variantKey });
    return textResponse(templateFor(HELP, variantKey), "high", detection, intent);
  }

  if (intent === "repeat") {
    if (!state.lastKnowledgeId) {
      return textResponse(templateFor(NO_PREVIOUS_ANSWER, variantKey), "low", detection, intent);
    }
    const record = retrievalEngine.recordsById.get(state.lastKnowledgeId);
    const result = buildKnowledgeAnswer(record, state.lastLanguage || variantKey, "high");
    updateConversation(conversationId, { lastIntent: intent, lastKnowledgeId: record.id, lastAnswerVariant: result.detectedVariant });
    return { ...result, detectedLanguage: detection.primaryLanguage, conversationId };
  }

  if (["switchToArabic", "switchToEnglish", "switchToArabizi"].includes(intent)) {
    if (!state.lastKnowledgeId) {
      return textResponse(templateFor(NO_PREVIOUS_ANSWER, variantKey), "low", detection, intent);
    }
    const targetVariant = intent === "switchToArabic" ? "ar_eg" : intent === "switchToEnglish" ? "en" : "arabizi";
    const record = retrievalEngine.recordsById.get(state.lastKnowledgeId);
    const result = buildKnowledgeAnswer(record, targetVariant, "high");
    updateConversation(conversationId, { lastIntent: intent, lastKnowledgeId: record.id, lastLanguage: targetVariant, lastAnswerVariant: targetVariant });
    return { ...result, detectedLanguage: detection.primaryLanguage, conversationId };
  }

  if (intent === "explainMore" || intent === "shorten") {
    // No pre-approved long/short subrecords exist yet in this build (see
    // docs/ENARA_CHATBOT.md limitations) — fall back to re-presenting the
    // same stored answer rather than fabricating a rewritten one.
    if (!state.lastKnowledgeId) {
      return textResponse(templateFor(NO_PREVIOUS_ANSWER, variantKey), "low", detection, intent);
    }
    const record = retrievalEngine.recordsById.get(state.lastKnowledgeId);
    const result = buildKnowledgeAnswer(record, state.lastLanguage || variantKey, "medium");
    updateConversation(conversationId, { lastIntent: intent, lastKnowledgeId: record.id });
    return { ...result, detectedLanguage: detection.primaryLanguage, conversationId };
  }

  // Otherwise: treat as a genuine knowledge question.
  const results = retrievalEngine.scoreQuery(message, { topK });
  const confidence = classifyConfidence(results);

  if (confidence.level === "high") {
    const record = retrievalEngine.recordsById.get(confidence.top.knowledgeId);
    const result = buildKnowledgeAnswer(record, variantKey, "high");
    updateConversation(conversationId, {
      lastIntent: "knowledge_lookup",
      lastKnowledgeId: record.id,
      lastLanguage: variantKey,
      lastAnswerVariant: variantKey,
    });
    return { ...result, detectedLanguage: detection.primaryLanguage, conversationId };
  }

  if (confidence.level === "medium") {
    updateConversation(conversationId, { lastIntent: "clarification" });
    return {
      knowledgeId: null,
      answer: templateFor(CLARIFICATION_INTRO, variantKey),
      detectedVariant: variantKey,
      confidenceLevel: "medium",
      suggestedQuestions: relatedQuestions(retrievalEngine.recordsById, results),
      sources: [],
      speech: { language: azureLocaleFor(variantKey), text: templateFor(CLARIFICATION_INTRO, "ar_eg") },
      detectedLanguage: detection.primaryLanguage,
      conversationId,
    };
  }

  updateConversation(conversationId, { lastIntent: "fallback" });
  return {
    knowledgeId: null,
    answer: templateFor(FALLBACK, variantKey),
    detectedVariant: variantKey,
    confidenceLevel: "low",
    suggestedQuestions: [],
    sources: [],
    speech: { language: azureLocaleFor(variantKey), text: templateFor(FALLBACK, "ar_eg") },
    detectedLanguage: detection.primaryLanguage,
    conversationId,
  };
}

function textResponse(text, confidenceLevel, detection, intent) {
  return {
    knowledgeId: null,
    answer: text,
    confidenceLevel,
    intent,
    suggestedQuestions: [],
    sources: [],
    speech: null,
    detectedLanguage: detection.primaryLanguage,
  };
}
