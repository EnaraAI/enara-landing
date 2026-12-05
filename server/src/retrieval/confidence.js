// Confidence thresholds calibrated against server/data/eval — see
// docs/ENARA_CHATBOT.md for the evaluation run. Kept as plain exported
// numbers so they can be overridden via env vars without code changes.
//
// `high` was raised from 0.62 to 0.78 after a real production miss: "how
// to contact enara" scored 0.6524 against an unrelated "how management
// connects to enara" record (there's no semantic/embedding layer here —
// see hybridRetrieval.js — so lexically-similar-but-different words like
// "contact"/"connect" can score deceptively high). Checking the full
// 815-case eval set showed every legitimately correct top-1 match scores
// >= 0.8415, so 0.78 rejects near-misses like that one with real margin
// to spare, and (verified via `npm run eval:retrieval`) demotes zero
// correct answers — recall@1/3/5, MRR, and per-type accuracy all stay 1.0.

export const DEFAULT_THRESHOLDS = {
  high: Number(process.env.RAG_HIGH_CONFIDENCE_THRESHOLD ?? 0.78),
  medium: Number(process.env.RAG_MEDIUM_CONFIDENCE_THRESHOLD ?? 0.4),
  minMargin: Number(process.env.RAG_MIN_SCORE_MARGIN ?? 0.06),
};

/**
 * Decides high / medium / low confidence from a ranked result list.
 * A high top score is not enough on its own — if the runner-up is too
 * close (small margin), we downgrade to medium so the bot asks for
 * clarification instead of guessing between two similar records.
 */
export function classifyConfidence(rankedResults, thresholds = DEFAULT_THRESHOLDS) {
  if (!rankedResults || rankedResults.length === 0) {
    return { level: "low", top: null, margin: null };
  }

  const top = rankedResults[0];
  const second = rankedResults[1];
  const margin = second ? top.finalScore - second.finalScore : 1;

  if (top.aliasMatched) {
    return { level: "high", top, margin, reason: "exact_alias_match" };
  }

  if (top.finalScore >= thresholds.high && margin >= thresholds.minMargin) {
    return { level: "high", top, margin, reason: "score_above_high_threshold" };
  }

  if (top.finalScore >= thresholds.medium) {
    return { level: "medium", top, margin, reason: "score_in_medium_band_or_low_margin" };
  }

  return { level: "low", top, margin, reason: "score_below_medium_threshold" };
}
