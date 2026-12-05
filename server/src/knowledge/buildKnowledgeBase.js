import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { parseEnaraQaDocx } from "./parseDocx.js";
import { validateRawRecords, stableId, recordContentHash } from "./validate.js";
import { validateRecordTranslations } from "./translationValidation.js";
import { normalizeForRetrieval, normalizeEnglish } from "../nlp/normalize.js";
import { extractEntities } from "../nlp/entities.js";
import { charNgramVector } from "../nlp/charNgram.js";
import { tokenize, buildWordDf } from "../nlp/wordTfidf.js";
import { buildBm25Index } from "../nlp/bm25.js";

const STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "does", "do", "what", "who", "how", "of",
  "to", "for", "and", "or", "in", "on", "at", "with", "it", "its", "this",
  "that", "be", "can", "will",
]);

function mechanicalEnglishAliases(question) {
  const noQuestionMark = question.replace(/\?$/, "").trim();
  const lower = noQuestionMark.toLowerCase();
  const keywords = lower
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w))
    .join(" ");

  const aliases = new Set([noQuestionMark, lower]);
  if (keywords && keywords !== lower) aliases.add(keywords);
  aliases.delete(question);
  return [...aliases].filter(Boolean).slice(0, 3);
}

function categoryForQuestionNumber(n) {
  if (n <= 30) return "company_overview";
  if (n <= 60) return "ai_tutor";
  if (n <= 80) return "avatar_and_interaction";
  if (n <= 110) return "curriculum_and_content";
  if (n <= 140) return "teachers_and_educators";
  if (n <= 160) return "students_and_learning";
  if (n <= 180) return "platform_and_configuration";
  return "product_summary_and_benefits";
}

function buildRecord(raw, manualTranslation) {
  const id = stableId(raw.questionNumber);
  const enText = `${raw.question} ${raw.answer}`;
  const normalizedEn = normalizeForRetrieval(enText);
  const entities = extractEntities(normalizeEnglish(enText));

  const versions = {
    en: { question: raw.question, answer: raw.answer },
    ar_eg: manualTranslation ? manualTranslation.ar_eg : null,
    arabizi: manualTranslation ? manualTranslation.arabizi : null,
    code_switch: manualTranslation ? manualTranslation.code_switch : null,
  };

  const aliases = {
    en: mechanicalEnglishAliases(raw.question).concat(manualTranslation?.aliases?.en || []),
    ar_eg: manualTranslation?.aliases?.ar_eg || [],
    arabizi: manualTranslation?.aliases?.arabizi || [],
    code_switch: manualTranslation?.aliases?.code_switch || [],
  };

  const translationStatus = manualTranslation
    ? { ar_eg: "draft_pending_human_review", arabizi: "draft_pending_human_review", code_switch: "draft_pending_human_review" }
    : { ar_eg: "not_yet_translated", arabizi: "not_yet_translated", code_switch: "not_yet_translated" };

  const record = {
    id,
    questionNumber: raw.questionNumber,
    category: categoryForQuestionNumber(raw.questionNumber),
    source: "ENARA_200_Questions_and_Answers.docx",
    intent: "knowledge_lookup",
    versions,
    aliases,
    keywords: [...new Set(normalizedEn.split(" ").filter((w) => w.length > 2))].slice(0, 15),
    entities,
    translationStatus,
    contentHash: recordContentHash(raw.question, raw.answer),
  };

  return record;
}

function buildRetrievalDocsForRecord(record) {
  // Every searchable string for this record (question, aliases, across
  // languages that exist) becomes one retrieval "document" pointing back
  // at the parent knowledgeId — this is what lets an alias match resolve
  // to the full record without duplicating the stored answer.
  const docs = [];
  const push = (text, language) => {
    if (!text) return;
    const normalized = normalizeForRetrieval(text);
    if (!normalized) return;
    docs.push({
      knowledgeId: record.id,
      language,
      originalText: text,
      normalizedText: normalized,
      tokens: tokenize(normalized),
    });
  };

  push(record.versions.en.question, "en");
  for (const alias of record.aliases.en) push(alias, "en");

  for (const lang of ["ar_eg", "arabizi", "code_switch"]) {
    if (record.versions[lang]?.question) push(record.versions[lang].question, lang);
    for (const alias of record.aliases[lang] || []) push(alias, lang);
  }

  return docs;
}

export async function buildKnowledgeBase({ docxPath, manualTranslationsPath, outputDir }) {
  const { records: rawRecords, malformed, sourceHash, title } = await parseEnaraQaDocx(docxPath);
  const validation = validateRawRecords(rawRecords, malformed);

  const manualTranslationsRaw = JSON.parse(await readFile(manualTranslationsPath, "utf-8"));
  const manualByNumber = manualTranslationsRaw.records;

  const knowledgeRecords = rawRecords
    .sort((a, b) => a.questionNumber - b.questionNumber)
    .map((raw) => buildRecord(raw, manualByNumber[String(raw.questionNumber)]));

  const translationIssues = knowledgeRecords
    .filter((r) => r.versions.ar_eg)
    .flatMap((r) => validateRecordTranslations(r));

  const pendingTranslation = knowledgeRecords
    .filter((r) => !r.versions.ar_eg)
    .map((r) => ({ knowledgeId: r.id, questionNumber: r.questionNumber, question: r.versions.en.question }));

  // Build and persist retrieval indexes so the server never recomputes
  // them per request.
  const allDocs = knowledgeRecords.flatMap(buildRetrievalDocsForRecord);
  const wordDfIndex = buildWordDf(allDocs.map((d) => ({ id: d.knowledgeId, tokens: d.tokens })));
  const bm25Index = buildBm25Index(allDocs.map((d, i) => ({ id: String(i), tokens: d.tokens })));

  const retrievalDocs = allDocs.map((d, i) => ({
    docIndex: i,
    knowledgeId: d.knowledgeId,
    language: d.language,
    originalText: d.originalText,
    normalizedText: d.normalizedText,
    charNgramVector: Object.fromEntries(charNgramVector(d.normalizedText, 3)),
  }));

  const knowledgeBase = {
    schemaVersion: "1.0.0",
    generatedAt: new Date().toISOString(),
    sourceTitle: title,
    sourceHash,
    recordCount: knowledgeRecords.length,
    translatedRecordCount: knowledgeRecords.filter((r) => r.versions.ar_eg).length,
    records: knowledgeRecords,
  };

  const retrievalIndex = {
    schemaVersion: "1.0.0",
    generatedAt: new Date().toISOString(),
    sourceHash,
    wordDfIndex,
    bm25Index,
    documents: retrievalDocs,
  };

  const reviewReport = {
    generatedAt: new Date().toISOString(),
    sourceValidation: validation,
    translationAutomatedIssues: translationIssues,
    recordsPendingTranslation: pendingTranslation,
    recordsRequiringHumanReview: knowledgeRecords
      .filter((r) => r.versions.ar_eg)
      .map((r) => ({ knowledgeId: r.id, questionNumber: r.questionNumber, reason: "draft translation not yet reviewed by a native Egyptian Arabic speaker" })),
  };

  await mkdir(outputDir, { recursive: true });
  await writeFile(path.join(outputDir, "knowledge-base.json"), JSON.stringify(knowledgeBase, null, 2));
  await writeFile(path.join(outputDir, "retrieval-index.json"), JSON.stringify(retrievalIndex, null, 2));
  await writeFile(path.join(outputDir, "translation-review-report.json"), JSON.stringify(reviewReport, null, 2));

  return { knowledgeBase, retrievalIndex, reviewReport, validation };
}
