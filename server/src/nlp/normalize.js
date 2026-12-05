// Multilingual normalization for RETRIEVAL ONLY. The original user text is
// always preserved separately and shown to the user unchanged — these
// functions never touch what gets displayed or spoken.

const ARABIC_DIACRITICS_RE = /[ً-ْٰۖ-ۭ]/g;
const TATWEEL_RE = /ـ/g;
const EASTERN_DIGITS = "٠١٢٣٤٥٦٧٨٩";

const ENGLISH_MISSPELLINGS = new Map([
  ["enera", "enara"],
  ["anara", "enara"],
  ["enarra", "enara"],
  ["enar", "enara"],
]);

export function normalizeWhitespaceAndPunctuation(text) {
  return text
    .replace(/\s+/g, " ")
    .replace(/[!?.]{2,}/g, (m) => m[0])
    .trim();
}

export function normalizeEnglish(text) {
  let t = normalizeWhitespaceAndPunctuation(text.toLowerCase());
  t = t.replace(/[^a-z0-9\s']/g, " ");
  t = t.replace(/\s+/g, " ").trim();
  const tokens = t.split(" ").map((tok) => ENGLISH_MISSPELLINGS.get(tok) || tok);
  return tokens.join(" ");
}

export function normalizeArabic(text) {
  let t = text.normalize("NFC");
  t = t.replace(ARABIC_DIACRITICS_RE, "");
  t = t.replace(TATWEEL_RE, "");
  t = t.replace(/[إأآا]/g, "ا");
  t = t.replace(/ى/g, "ي");
  t = t.replace(/ة/g, "ه");
  t = t.replace(/ؤ/g, "و");
  t = t.replace(/ئ/g, "ي");
  t = t.replace(/[؟،؛]/g, " ");
  for (let i = 0; i < EASTERN_DIGITS.length; i++) {
    t = t.split(EASTERN_DIGITS[i]).join(String(i));
  }
  t = normalizeWhitespaceAndPunctuation(t);
  return t;
}

export function normalizeArabizi(text) {
  let t = text.toLowerCase();
  t = t.replace(/[^a-z0-9\s']/g, " ");
  t = t.replace(/(.)\1{2,}/g, "$1$1");
  t = normalizeWhitespaceAndPunctuation(t);
  return t;
}

/**
 * Produces a single normalized string suitable for lexical/semantic
 * retrieval regardless of the detected language, by normalizing Arabic
 * script runs and Latin script runs separately, then rejoining — this
 * keeps code-switched queries usable without discarding either half.
 */
export function normalizeForRetrieval(text) {
  const arabicRuns = text.match(/[\u0600-\u06FF]+/g) || [];
  const latinRuns = text.match(/[A-Za-z0-9']+/g) || [];

  const normalizedArabic = arabicRuns.map(normalizeArabic);
  const normalizedLatin = latinRuns.map((run) => {
    const asEnglish = normalizeEnglish(run);
    return asEnglish;
  });

  return [...normalizedArabic, ...normalizedLatin].join(" ").trim();
}
