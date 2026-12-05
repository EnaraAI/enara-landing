// Character n-gram cosine similarity. This is what lets Arabizi spelling
// variants ("eh"/"eih", "3andy"/"3anda") and minor typos still match without
// any dictionary or external model — purely local vector math.

export function charNgrams(text, n = 3) {
  const padded = ` ${text} `;
  const grams = [];
  for (let i = 0; i <= padded.length - n; i++) {
    grams.push(padded.slice(i, i + n));
  }
  return grams;
}

export function charNgramVector(text, n = 3) {
  const grams = charNgrams(text, n);
  const vector = new Map();
  for (const g of grams) {
    vector.set(g, (vector.get(g) || 0) + 1);
  }
  return vector;
}

export function cosineSimilaritySparse(vecA, vecB) {
  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (const value of vecA.values()) normA += value * value;
  for (const value of vecB.values()) normB += value * value;

  const [smaller, larger] = vecA.size <= vecB.size ? [vecA, vecB] : [vecB, vecA];
  for (const [key, value] of smaller.entries()) {
    const other = larger.get(key);
    if (other) dot += value * other;
  }

  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export function charNgramSimilarity(textA, textB, n = 3) {
  return cosineSimilaritySparse(charNgramVector(textA, n), charNgramVector(textB, n));
}
