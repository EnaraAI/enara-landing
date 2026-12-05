#!/usr/bin/env node
// One-off: append a hand-authored record to the knowledge base and fully
// rebuild the retrieval index (word-DF, BM25, char n-grams) over the whole
// corpus — those are corpus-wide statistics, so they can't just be
// appended for the new record alone. Mirrors the indexing logic in
// knowledge/buildKnowledgeBase.js exactly; only the "read raw Q&A pairs
// from the docx" step is replaced, since new records here are authored by
// hand instead of parsed from ENARA_200_Questions_and_Answers.docx.
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { normalizeForRetrieval, normalizeEnglish } from "../src/nlp/normalize.js";
import { extractEntities } from "../src/nlp/entities.js";
import { charNgramVector } from "../src/nlp/charNgram.js";
import { tokenize, buildWordDf } from "../src/nlp/wordTfidf.js";
import { buildBm25Index } from "../src/nlp/bm25.js";
import { recordContentHash } from "../src/knowledge/validate.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const knowledgeDir = path.resolve(__dirname, "../data/knowledge");

function buildRetrievalDocsForRecord(record) {
  const docs = [];
  const push = (text, language) => {
    if (!text) return;
    const normalized = normalizeForRetrieval(text);
    if (!normalized) return;
    docs.push({ knowledgeId: record.id, language, originalText: text, normalizedText: normalized, tokens: tokenize(normalized) });
  };
  push(record.versions.en.question, "en");
  for (const alias of record.aliases.en) push(alias, "en");
  for (const lang of ["ar_eg", "arabizi", "code_switch"]) {
    if (record.versions[lang]?.question) push(record.versions[lang].question, lang);
    for (const alias of record.aliases[lang] || []) push(alias, lang);
  }
  return docs;
}

const knowledgeBase = JSON.parse(await readFile(path.join(knowledgeDir, "knowledge-base.json"), "utf-8"));

// Sourced entirely from existing, published site content (src/data/content.js
// footer block) — no invented contact details.
const question = "How can I contact ENARA?";
const answer =
  "You can reach the ENARA team at partnerships@enara.app for partnership inquiries or invest@enara.app for investor relations, connect with ENARA on Facebook or LinkedIn, or book a live demo directly from this site.";
const id = "enara-q201";

if (knowledgeBase.records.some((r) => r.id === id)) {
  console.log(`[enara:add-record] ${id} already exists — skipping.`);
  process.exit(0);
}

const enText = `${question} ${answer}`;
const record = {
  id,
  questionNumber: 201,
  category: "contact_and_support",
  source: "src/data/content.js (footer contacts)",
  intent: "knowledge_lookup",
  versions: {
    en: { question, answer },
    ar_eg: null,
    arabizi: null,
    code_switch: null,
  },
  aliases: {
    en: ["contact enara", "how to reach enara", "enara contact information", "get in touch with enara"],
    ar_eg: [],
    arabizi: [],
    code_switch: [],
  },
  keywords: [...new Set(normalizeForRetrieval(enText).split(" ").filter((w) => w.length > 2))].slice(0, 15),
  entities: extractEntities(normalizeEnglish(enText)),
  translationStatus: { ar_eg: "not_yet_translated", arabizi: "not_yet_translated", code_switch: "not_yet_translated" },
  contentHash: recordContentHash(question, answer),
};

knowledgeBase.records.push(record);
knowledgeBase.recordCount = knowledgeBase.records.length;
knowledgeBase.generatedAt = new Date().toISOString();

const allDocs = knowledgeBase.records.flatMap(buildRetrievalDocsForRecord);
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

const existingIndex = JSON.parse(await readFile(path.join(knowledgeDir, "retrieval-index.json"), "utf-8"));
const retrievalIndex = {
  ...existingIndex,
  generatedAt: new Date().toISOString(),
  wordDfIndex,
  bm25Index,
  documents: retrievalDocs,
};

await writeFile(path.join(knowledgeDir, "knowledge-base.json"), JSON.stringify(knowledgeBase, null, 2));
await writeFile(path.join(knowledgeDir, "retrieval-index.json"), JSON.stringify(retrievalIndex, null, 2));

console.log(`[enara:add-record] added ${id}, rebuilt index over ${knowledgeBase.records.length} records / ${allDocs.length} retrieval docs.`);
