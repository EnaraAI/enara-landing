// Automated sanity checks for static translations. These catch mechanical
// problems (numbers/entities appearing only in a translation, Arabic script
// leaking into Arabizi, empty fields) — they cannot verify translation
// *quality* or fluency. Every record that fails a check, or that was never
// reviewed by a human, is listed in the human-review report.

const ARABIC_SCRIPT_RE = /[\u0600-\u06FF]/;
const PERMITTED_ARABIZI_RE = /^[A-Za-z0-9\s.,;!?'"()/&:%-]*$/;
// Deliberately excludes digits with a letter immediately adjacent on
// either side — Arabizi legitimately embeds digits as phonemes inside
// words (e.g. "ta3limeya" for تعليمية, "7aga" for حاجة), which are not
// numbers and must not be flagged as fabricated content.
const NUMBER_RE = /(?<![a-zA-Z])\d+(?:\.\d+)?(?![a-zA-Z])/g;

function extractNumbers(text) {
  return (text.match(NUMBER_RE) || []).map((n) => n.replace(/^0+(?=\d)/, ""));
}

export function validateArabiziField(fieldName, text) {
  const issues = [];
  if (!text || text.trim().length === 0) {
    issues.push({ type: "empty_field", field: fieldName });
    return issues;
  }
  if (ARABIC_SCRIPT_RE.test(text)) {
    issues.push({ type: "arabic_script_in_arabizi", field: fieldName, text });
  }
  if (!PERMITTED_ARABIZI_RE.test(text)) {
    const disallowed = [...text].filter((ch) => !PERMITTED_ARABIZI_RE.test(ch) && !/\s/.test(ch));
    issues.push({ type: "disallowed_characters_in_arabizi", field: fieldName, disallowed: [...new Set(disallowed)] });
  }
  return issues;
}

export function validateNumberConsistency(sourceText, translatedText, fieldLabel) {
  const issues = [];
  const sourceNumbers = new Set(extractNumbers(sourceText));
  const translatedNumbers = extractNumbers(translatedText);
  for (const n of translatedNumbers) {
    if (!sourceNumbers.has(n)) {
      issues.push({ type: "number_introduced_in_translation", field: fieldLabel, number: n });
    }
  }
  return issues;
}

export function validateNonEmpty(fieldLabel, text) {
  if (!text || text.trim().length === 0) {
    return [{ type: "empty_field", field: fieldLabel }];
  }
  return [];
}

export function validateAnswerLengthAnomaly(sourceText, translatedText, fieldLabel) {
  const sourceLen = sourceText.length;
  const translatedLen = translatedText.length;
  if (sourceLen === 0) return [];
  const ratio = translatedLen / sourceLen;
  if (ratio < 0.35 || ratio > 3) {
    return [{ type: "length_anomaly", field: fieldLabel, sourceLength: sourceLen, translatedLength: translatedLen, ratio: Number(ratio.toFixed(2)) }];
  }
  return [];
}

/**
 * Runs all automated checks for one knowledge record's multilingual
 * variants and returns a flat issue list. `reviewed: false` records (the
 * default unless explicitly marked) are always added to the human-review
 * report regardless of whether automated checks pass — passing automated
 * checks is not proof of correct, natural translation.
 */
export function validateRecordTranslations(record) {
  const issues = [];
  const en = record.versions.en;

  for (const lang of ["ar_eg", "arabizi", "code_switch"]) {
    const variant = record.versions[lang];
    if (!variant || !variant.question || !variant.answer) {
      issues.push({ type: "missing_variant", language: lang, knowledgeId: record.id });
      continue;
    }

    issues.push(...validateNonEmpty(`${lang}.question`, variant.question).map((i) => ({ ...i, knowledgeId: record.id })));
    issues.push(...validateNonEmpty(`${lang}.answer`, variant.answer).map((i) => ({ ...i, knowledgeId: record.id })));

    if (lang === "arabizi") {
      issues.push(...validateArabiziField("arabizi.question", variant.question).map((i) => ({ ...i, knowledgeId: record.id })));
      issues.push(...validateArabiziField("arabizi.answer", variant.answer).map((i) => ({ ...i, knowledgeId: record.id })));
    }

    if (variant.answer) {
      issues.push(...validateNumberConsistency(en.answer, variant.answer, `${lang}.answer`).map((i) => ({ ...i, knowledgeId: record.id })));
      issues.push(...validateAnswerLengthAnomaly(en.answer, variant.answer, `${lang}.answer`).map((i) => ({ ...i, knowledgeId: record.id })));
    }
  }

  return issues;
}

export function sanitizeArabiziFallback(text) {
  // Strips any Arabic-script characters that slipped in and collapses the
  // resulting whitespace, so the stored fallback string is guaranteed
  // Latin-only. Used for the one hand-authored Arabizi fallback string
  // required by spec, and safe to reuse anywhere else.
  return text
    .split("")
    .filter((ch) => !ARABIC_SCRIPT_RE.test(ch))
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}
