// A small closed vocabulary of ENARA-domain entities/keywords used for the
// entityScore term in the hybrid ranking formula. Deterministic lookup only
// — no NER model involved.

export const ENARA_ENTITIES = [
  "enara", "ai tutor", "tutor", "avatar", "curriculum", "assessment",
  "quiz", "analytics", "dashboard", "lms", "mena", "egypt", "gcc",
  "teacher", "teachers", "educator", "student", "students", "institution",
  "school", "university", "training provider", "generative learning",
  "voice", "arabic", "24/7", "intervention", "retrieval", "engine",
];

export function extractEntities(normalizedText) {
  const found = [];
  for (const entity of ENARA_ENTITIES) {
    if (normalizedText.includes(entity)) found.push(entity);
  }
  return found;
}

/**
 * entityScore is a bounded 0-1 signal: how much of the query's entity
 * mentions are also present in the candidate record's entity set.
 */
export function entityOverlapScore(queryEntities, recordEntities) {
  if (queryEntities.length === 0) return 0;
  const recordSet = new Set(recordEntities);
  const overlap = queryEntities.filter((e) => recordSet.has(e)).length;
  return overlap / queryEntities.length;
}
