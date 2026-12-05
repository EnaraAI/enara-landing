import { describe, it, expect } from "vitest";
import { createRetrievalEngine } from "../src/retrieval/hybridRetrieval.js";
import { classifyConfidence } from "../src/retrieval/confidence.js";
import { buildFixtureKnowledgeAndIndex } from "./fixtures/buildFixtureIndex.js";

const { knowledgeBase, retrievalIndex } = buildFixtureKnowledgeAndIndex();
const engine = createRetrievalEngine({ knowledgeBase, retrievalIndex });

describe("hybrid retrieval", () => {
  it("retrieves the correct record for an exact english question", () => {
    const results = engine.scoreQuery("What is ENARA?");
    expect(results[0].knowledgeId).toBe("enara-q001");
  });

  it("retrieves the correct record for an english paraphrase", () => {
    const results = engine.scoreQuery("Can you tell me about ENARA");
    expect(results[0].knowledgeId).toBe("enara-q001");
  });

  it("retrieves the correct record for egyptian arabic", () => {
    const results = engine.scoreQuery("إيه هي ENARA؟");
    expect(results[0].knowledgeId).toBe("enara-q001");
  });

  it("retrieves the correct record for an arabizi spelling variant", () => {
    const results = engine.scoreQuery("eih hya enara");
    expect(results[0].knowledgeId).toBe("enara-q001");
  });

  it("retrieves the correct record for a code-switched query", () => {
    const results = engine.scoreQuery("ENARA يعني ايه");
    expect(results[0].knowledgeId).toBe("enara-q001");
  });

  it("handles a common misspelling", () => {
    const results = engine.scoreQuery("what is enera");
    expect(results[0].knowledgeId).toBe("enara-q001");
  });

  it("gives an exact alias match the deterministic high-confidence boost", () => {
    const results = engine.scoreQuery("who is enara for");
    expect(results[0].aliasMatched).toBe(true);
    expect(results[0].finalScore).toBeGreaterThanOrEqual(0.99);
  });

  it("distinguishes between two different records", () => {
    const avatarResults = engine.scoreQuery("what is the enara avatar");
    expect(avatarResults[0].knowledgeId).toBe("enara-q051");

    const audienceResults = engine.scoreQuery("who is enara built for");
    expect(audienceResults[0].knowledgeId).toBe("enara-q004");
  });

  it("groups duplicate documents per record (no duplicate knowledgeIds in results)", () => {
    const results = engine.scoreQuery("enara");
    const ids = results.map((r) => r.knowledgeId);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("respects topK", () => {
    const results = engine.scoreQuery("enara", { topK: 2 });
    expect(results.length).toBeLessThanOrEqual(2);
  });
});

describe("confidence classification", () => {
  it("classifies an exact alias match as high confidence", () => {
    const results = engine.scoreQuery("what's enara");
    const confidence = classifyConfidence(results);
    expect(confidence.level).toBe("high");
  });

  it("never classifies a completely unrelated query as high confidence", () => {
    // With only 3 fixture records, medium vs. low is threshold-sensitive
    // noise — what must always hold is that it's never mistaken for a
    // confident match. See data/eval/retrieval-eval-report.json for
    // low-vs-medium calibration against the real (200-record) corpus.
    const results = engine.scoreQuery("what is the weather forecast for tomorrow in tokyo");
    const confidence = classifyConfidence(results);
    expect(confidence.level).not.toBe("high");
  });

  it("never returns high confidence for an out-of-scope query", () => {
    const results = engine.scoreQuery("recommend me a good pizza restaurant nearby");
    const confidence = classifyConfidence(results);
    expect(confidence.level).not.toBe("high");
  });
});
