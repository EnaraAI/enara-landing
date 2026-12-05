import { normalizeForRetrieval, normalizeEnglish } from "../nlp/normalize.js";
import { charNgramVector, cosineSimilaritySparse } from "../nlp/charNgram.js";
import { tokenize, wordTfidfSimilarity } from "../nlp/wordTfidf.js";
import { bm25Scores, normalizeScoreMap } from "../nlp/bm25.js";
import { fuzzySimilarity } from "../nlp/fuzzy.js";
import { extractEntities, entityOverlapScore } from "../nlp/entities.js";

// Starting weights per the spec's suggested formula. These are the values
// tuned against server/data/eval/retrieval-eval-report.json — see
// docs/ENARA_CHATBOT.md "How weights were selected" for the evaluation run
// that justifies them. They are intentionally simple to re-tune: change the
// numbers here and re-run `npm run eval:retrieval`.
export const DEFAULT_WEIGHTS = {
  semantic: 0, // no local embedding model is wired in this build — see docs.
  character: 0.35,
  word: 0.2,
  bm25: 0.2,
  fuzzy: 0.1,
  entity: 0.15,
};

export const DEFAULT_TOP_K = 5;
export const ALIAS_EXACT_MATCH_SCORE = 0.99;

/**
 * Builds an in-memory query engine from a persisted retrieval index +
 * knowledge base. Nothing here recomputes the corpus-wide indexes — those
 * were built once at ingestion time and are just looked up.
 */
export function createRetrievalEngine({ knowledgeBase, retrievalIndex, weights = DEFAULT_WEIGHTS }) {
  const recordsById = new Map(knowledgeBase.records.map((r) => [r.id, r]));
  const documents = retrievalIndex.documents;

  function scoreQuery(rawQuery, { topK = DEFAULT_TOP_K } = {}) {
    const normalizedQuery = normalizeForRetrieval(rawQuery);
    const queryTokens = tokenize(normalizedQuery);
    const queryNgrams = charNgramVector(normalizedQuery, 3);
    const queryEntities = extractEntities(normalizeEnglish(rawQuery));

    const bm25Raw = bm25Scores(retrievalIndex.bm25Index, queryTokens);
    const bm25Normalized = normalizeScoreMap(bm25Raw);

    // Exact normalized alias match: deterministic high-confidence shortcut.
    const exactMatchDoc = documents.find((d) => d.normalizedText === normalizedQuery);

    const perDocScores = documents.map((doc, i) => {
      const characterScore = cosineSimilaritySparse(queryNgrams, new Map(Object.entries(doc.charNgramVector)));
      const wordScore = wordTfidfSimilarity(queryTokens, tokenize(doc.normalizedText), retrievalIndex.wordDfIndex);
      const bm25Score = bm25Normalized.get(String(i)) || 0;
      const fuzzyScore = fuzzySimilarity(normalizedQuery, doc.normalizedText);
      const record = recordsById.get(doc.knowledgeId);
      const entityScore = entityOverlapScore(queryEntities, record?.entities || []);

      let finalScore =
        weights.character * characterScore +
        weights.word * wordScore +
        weights.bm25 * bm25Score +
        weights.fuzzy * fuzzyScore +
        weights.entity * entityScore;

      const aliasMatched = doc === exactMatchDoc;
      if (aliasMatched) finalScore = Math.max(finalScore, ALIAS_EXACT_MATCH_SCORE);

      return {
        knowledgeId: doc.knowledgeId,
        docLanguage: doc.language,
        matchedText: doc.originalText,
        source: record?.source,
        questionNumber: record?.questionNumber,
        semanticScore: 0,
        characterScore: Number(characterScore.toFixed(4)),
        wordScore: Number(wordScore.toFixed(4)),
        bm25Score: Number(bm25Score.toFixed(4)),
        fuzzyScore: Number(fuzzyScore.toFixed(4)),
        entityScore: Number(entityScore.toFixed(4)),
        aliasMatched,
        finalScore: Number(finalScore.toFixed(4)),
      };
    });

    // Group by knowledgeId, keep the best-scoring document per record
    // (parent-record grouping + duplicate-result removal), then sort with
    // a deterministic tie-break on questionNumber.
    const bestPerRecord = new Map();
    for (const s of perDocScores) {
      const existing = bestPerRecord.get(s.knowledgeId);
      if (!existing || s.finalScore > existing.finalScore) bestPerRecord.set(s.knowledgeId, s);
    }

    const ranked = [...bestPerRecord.values()].sort((a, b) => {
      if (b.finalScore !== a.finalScore) return b.finalScore - a.finalScore;
      return a.questionNumber - b.questionNumber;
    });

    return ranked.slice(0, topK);
  }

  return { scoreQuery, recordsById };
}
