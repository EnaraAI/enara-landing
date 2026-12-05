// Word-level TF-IDF cosine similarity, precomputed over the fixed local
// knowledge corpus at build time. Reuses the same sparse cosine machinery
// as the character n-gram scorer.

import { cosineSimilaritySparse } from "./charNgram.js";

export function tokenize(text) {
  return text.split(/\s+/).filter(Boolean);
}

export function buildWordDf(documents) {
  // documents: [{ id, tokens }]
  const df = new Map();
  for (const doc of documents) {
    for (const term of new Set(doc.tokens)) {
      df.set(term, (df.get(term) || 0) + 1);
    }
  }
  return { df: Object.fromEntries(df), N: documents.length };
}

function tfidfVector(tokens, dfIndex) {
  const counts = new Map();
  for (const t of tokens) counts.set(t, (counts.get(t) || 0) + 1);

  const vector = new Map();
  for (const [term, count] of counts.entries()) {
    const df = dfIndex.df[term] || 1;
    const idf = Math.log(1 + dfIndex.N / df);
    vector.set(term, (count / tokens.length) * idf);
  }
  return vector;
}

export function wordTfidfSimilarity(queryTokens, docTokens, dfIndex) {
  const queryVec = tfidfVector(queryTokens, dfIndex);
  const docVec = tfidfVector(docTokens, dfIndex);
  return cosineSimilaritySparse(queryVec, docVec);
}
