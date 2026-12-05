#!/usr/bin/env node
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readFile, writeFile } from "node:fs/promises";
import { createRetrievalEngine } from "../src/retrieval/hybridRetrieval.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const knowledgeBase = JSON.parse(await readFile(path.resolve(__dirname, "../data/knowledge/knowledge-base.json"), "utf-8"));
const retrievalIndex = JSON.parse(await readFile(path.resolve(__dirname, "../data/knowledge/retrieval-index.json"), "utf-8"));
const evalSet = JSON.parse(await readFile(path.resolve(__dirname, "../data/eval/eval-queries.json"), "utf-8"));

const engine = createRetrievalEngine({ knowledgeBase, retrievalIndex });

function recallAtK(cases, k) {
  const scoped = cases.filter((c) => c.expectedKnowledgeId !== null);
  if (scoped.length === 0) return null;
  const hits = scoped.filter((c) => c.topK.slice(0, k).some((r) => r.knowledgeId === c.expectedKnowledgeId));
  return hits.length / scoped.length;
}

function meanReciprocalRank(cases) {
  const scoped = cases.filter((c) => c.expectedKnowledgeId !== null);
  if (scoped.length === 0) return null;
  const reciprocalRanks = scoped.map((c) => {
    const rank = c.topK.findIndex((r) => r.knowledgeId === c.expectedKnowledgeId);
    return rank === -1 ? 0 : 1 / (rank + 1);
  });
  return reciprocalRanks.reduce((a, b) => a + b, 0) / reciprocalRanks.length;
}

function accuracyByType(cases) {
  const byType = {};
  for (const c of cases) {
    byType[c.type] = byType[c.type] || { total: 0, correct: 0 };
    byType[c.type].total += 1;
    const correct =
      c.expectedKnowledgeId === null ? c.confidenceLevel !== "high" : c.topK[0]?.knowledgeId === c.expectedKnowledgeId;
    if (correct) byType[c.type].correct += 1;
  }
  const result = {};
  for (const [type, stats] of Object.entries(byType)) {
    result[type] = { ...stats, accuracy: Number((stats.correct / stats.total).toFixed(3)) };
  }
  return result;
}

const { classifyConfidence } = await import("../src/retrieval/confidence.js");

const results = evalSet.cases.map((c) => {
  const topK = engine.scoreQuery(c.query, { topK: 5 });
  const confidence = classifyConfidence(topK);
  return { ...c, topK, confidenceLevel: confidence.level };
});

const report = {
  generatedAt: new Date().toISOString(),
  totalCases: results.length,
  recallAt1: recallAtK(results, 1),
  recallAt3: recallAtK(results, 3),
  recallAt5: recallAtK(results, 5),
  meanReciprocalRank: meanReciprocalRank(results),
  accuracyByType: accuracyByType(results),
  outOfScopeRejectionAccuracy: (() => {
    const oos = results.filter((c) => c.expectedKnowledgeId === null);
    if (oos.length === 0) return null;
    const correctlyRejected = oos.filter((c) => c.confidenceLevel !== "high").length;
    return Number((correctlyRejected / oos.length).toFixed(3));
  })(),
  cases: results.map((c) => ({
    query: c.query,
    type: c.type,
    expectedKnowledgeId: c.expectedKnowledgeId,
    topResult: c.topK[0] ? { knowledgeId: c.topK[0].knowledgeId, finalScore: c.topK[0].finalScore } : null,
    confidenceLevel: c.confidenceLevel,
    correct: c.expectedKnowledgeId === null ? c.confidenceLevel !== "high" : c.topK[0]?.knowledgeId === c.expectedKnowledgeId,
  })),
};

const outputPath = path.resolve(__dirname, "../data/eval/retrieval-eval-report.json");
await writeFile(outputPath, JSON.stringify(report, null, 2));

console.log(`[enara:eval] cases: ${report.totalCases}`);
console.log(`[enara:eval] recall@1=${report.recallAt1} recall@3=${report.recallAt3} recall@5=${report.recallAt5}`);
console.log(`[enara:eval] MRR=${report.meanReciprocalRank}`);
console.log(`[enara:eval] out-of-scope rejection accuracy=${report.outOfScopeRejectionAccuracy}`);
console.log(`[enara:eval] accuracy by type:`, report.accuracyByType);
console.log(`[enara:eval] wrote ${outputPath}`);
