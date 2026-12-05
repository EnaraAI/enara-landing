// Script and language detection for the ENARA deterministic pipeline.
// Purely rule-based (Unicode ranges + lexicon lookups) — no external
// language-ID service or model is called.

// Covers the Arabic (U+0600-U+06FF), Arabic Supplement (U+0750-U+077F), and
// Arabic Presentation Forms A/B (U+FB50-U+FDFF, U+FE70-U+FEFE) blocks.
// Written as \u escapes rather than literal characters so the source file
// can't silently pick up an invisible formatting character that a linter
// would otherwise (rightly) flag as irregular whitespace.
const ARABIC_SCRIPT_RE = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFE]/;
const LATIN_LETTER_RE = /[A-Za-z]/;

// Arabizi commonly repurposes these digits as Arabic phonemes:
// 2=ء/ق  3=ع  5=خ  6=ط  7=ح  8=غ/ق  9=ص
const ARABIZI_DIGIT_RE = /[23567890]/;

// A small closed lexicon of very common Egyptian Arabizi words/particles.
// This is a detection aid, not a translation source.
const ARABIZI_WORDS = new Set([
  "eh", "eih", "ezay", "izay", "azay", "fein", "feen", "leih", "leh", "ya3ny",
  "yaani", "enta", "enty", "howa", "heya", "ana", "احنا", "ehna", "3andy",
  "3andak", "3andek", "momken", "mumkin", "3ashan", "3shan", "3alashan",
  "keda", "kda", "kdah", "delwa2ty", "dlwaty", "dilwa2ti", "bardo", "brdo",
  "tab", "tayeb", "kwyes", "kwayes", "gamed", "gdan", "awi", "shokran",
  "shukran", "mesh", "msh", "wallahi", "walahy", "sa7", "sah", "7aga",
  "haga", "3arf", "3aref", "3arfa", "btbtbt",
]);

function countMatches(re, text) {
  const matches = text.match(new RegExp(re, "g"));
  return matches ? matches.length : 0;
}

/**
 * Detects scripts and a best-guess language/dialect label for routing.
 * primaryLanguage is one of: "en", "ar-EG", "arabizi".
 * This never mutates or discards the original text — callers keep it for
 * display and pass it separately to normalization.
 */
export function detectLanguage(originalText) {
  const text = (originalText || "").trim();

  const arabicCharCount = countMatches(ARABIC_SCRIPT_RE, text);
  const latinCharCount = countMatches(LATIN_LETTER_RE, text);

  const scripts = [];
  if (arabicCharCount > 0) scripts.push("Arabic");
  if (latinCharCount > 0) scripts.push("Latin");

  const tokens = text
    .toLowerCase()
    .split(/[^a-z0-9\u0600-\u06FF]+/i)
    .filter(Boolean);

  const arabiziTokenHits = tokens.filter(
    (t) => ARABIZI_WORDS.has(t) || (ARABIZI_DIGIT_RE.test(t) && /[a-z]/.test(t))
  ).length;

  const containsArabizi = latinCharCount > 0 && arabiziTokenHits > 0;
  const isCodeSwitched = arabicCharCount > 0 && latinCharCount > 0;

  let primaryLanguage = "en";
  if (arabicCharCount > 0 && arabicCharCount >= latinCharCount) {
    primaryLanguage = "ar-EG";
  } else if (containsArabizi) {
    primaryLanguage = "arabizi";
  } else if (latinCharCount === 0 && arabicCharCount === 0) {
    primaryLanguage = "unknown";
  }

  return {
    primaryLanguage,
    scripts,
    containsArabizi,
    isCodeSwitched,
  };
}
