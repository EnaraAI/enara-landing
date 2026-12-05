#!/usr/bin/env node
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildKnowledgeBase } from "../src/knowledge/buildKnowledgeBase.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const docxPath =
  process.env.ENARA_KNOWLEDGE_SOURCE_DOCX ||
  path.resolve(__dirname, "../../../ENARA_200_Questions_and_Answers.docx");
const manualTranslationsPath = path.resolve(__dirname, "../data/translations/manual-translations.json");
const outputDir = process.env.ENARA_INDEX_PATH || path.resolve(__dirname, "../data/knowledge");

console.log(`[enara:knowledge:build] source: ${docxPath}`);

const { knowledgeBase, reviewReport, validation } = await buildKnowledgeBase({
  docxPath,
  manualTranslationsPath,
  outputDir,
});

console.log(`[enara:knowledge:build] extracted ${validation.recordCount} records (expected 200, clean: ${validation.isClean})`);
console.log(`[enara:knowledge:build] translated (all 4 variants): ${knowledgeBase.translatedRecordCount}/${knowledgeBase.recordCount}`);
console.log(`[enara:knowledge:build] source issues: ${validation.issues.length}`);
console.log(`[enara:knowledge:build] translation automated issues: ${reviewReport.translationAutomatedIssues.length}`);
console.log(`[enara:knowledge:build] pending translation: ${reviewReport.recordsPendingTranslation.length}`);
console.log(`[enara:knowledge:build] wrote data/knowledge/{knowledge-base,retrieval-index,translation-review-report}.json`);

if (!validation.isClean) {
  console.warn("[enara:knowledge:build] WARNING: source validation issues found — see report above.");
}
