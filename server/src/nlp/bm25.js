// Minimal BM25 implementation over a small, fixed local corpus (the ENARA
// knowledge base). Deterministic, no external dependency — the index is a
// plain JSON-serializable object so it can be persisted and reloaded
// without recomputing anything per request.

const K1 = 1.5;
const B = 0.75;

export function buildBm25Index(documents) {
  // documents: [{ id: string, tokens: string[] }]
  const df = new Map();
  const docLen = new Map();
  const tf = new Map();

  for (const doc of documents) {
    docLen.set(doc.id, doc.tokens.length);
    const counts = new Map();
    for (const tok of doc.tokens) counts.set(tok, (counts.get(tok) || 0) + 1);
    tf.set(doc.id, counts);
    for (const tok of counts.keys()) df.set(tok, (df.get(tok) || 0) + 1);
  }

  const N = documents.length;
  const totalLen = [...docLen.values()].reduce((a, b) => a + b, 0);
  const avgdl = N > 0 ? totalLen / N : 0;

  return {
    N,
    avgdl,
    df: Object.fromEntries(df),
    docLen: Object.fromEntries(docLen),
    tf: Object.fromEntries([...tf.entries()].map(([id, counts]) => [id, Object.fromEntries(counts)])),
  };
}

function idf(index, term) {
  const n = index.df[term] || 0;
  return Math.log(1 + (index.N - n + 0.5) / (n + 0.5));
}

/**
 * Scores every document in the index against a token list. Returns a Map
 * of docId -> raw BM25 score (not normalized to 0-1 — callers should scale
 * relative to the max score in the result set before blending).
 */
export function bm25Scores(index, queryTokens) {
  const scores = new Map();
  const uniqueTerms = [...new Set(queryTokens)];

  for (const [docId, len] of Object.entries(index.docLen)) {
    let score = 0;
    const docTf = index.tf[docId] || {};
    for (const term of uniqueTerms) {
      const f = docTf[term] || 0;
      if (f === 0) continue;
      const numerator = f * (K1 + 1);
      const denominator = f + K1 * (1 - B + (B * len) / (index.avgdl || 1));
      score += idf(index, term) * (numerator / denominator);
    }
    if (score > 0) scores.set(docId, score);
  }

  return scores;
}

export function normalizeScoreMap(scoreMap) {
  const max = Math.max(0, ...scoreMap.values());
  if (max === 0) return scoreMap;
  const normalized = new Map();
  for (const [id, score] of scoreMap.entries()) normalized.set(id, score / max);
  return normalized;
}
