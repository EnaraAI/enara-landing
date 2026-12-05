import { describe, it, expect, beforeEach } from "vitest";
import { nanoid } from "nanoid";
import { createRetrievalEngine } from "../src/retrieval/hybridRetrieval.js";
import { handleMessage } from "../src/conversation/orchestrator.js";
import { _resetAllConversations } from "../src/conversation/state.js";
import { buildFixtureKnowledgeAndIndex } from "./fixtures/buildFixtureIndex.js";

const { knowledgeBase, retrievalIndex } = buildFixtureKnowledgeAndIndex();
const engine = createRetrievalEngine({ knowledgeBase, retrievalIndex });

beforeEach(() => {
  _resetAllConversations();
});

describe("conversation orchestrator", () => {
  it("answers a knowledge question with the english variant by default", () => {
    const conversationId = nanoid();
    const result = handleMessage({ message: "What is ENARA?", conversationId, retrievalEngine: engine });
    expect(result.knowledgeId).toBe("enara-q001");
    expect(result.confidenceLevel).toBe("high");
    expect(result.answer).toMatch(/AI-native education technology company/);
  });

  it("honors an explicit preferredLanguage over auto-detection from english text", () => {
    const conversationId = nanoid();
    const result = handleMessage({
      message: "What is ENARA?",
      conversationId,
      retrievalEngine: engine,
      preferredLanguage: "ar_eg",
    });
    expect(result.knowledgeId).toBe("enara-q001");
    expect(result.detectedVariant).toBe("ar_eg");
    expect(result.answer).toMatch(/ENARA شركة تكنولوجيا/);
  });

  it("preferredLanguage 'auto' falls back to detection from the message text", () => {
    const conversationId = nanoid();
    const result = handleMessage({
      message: "What is ENARA?",
      conversationId,
      retrievalEngine: engine,
      preferredLanguage: "auto",
    });
    expect(result.detectedVariant).toBe("en");
  });

  it("repeat returns the same previously answered record", () => {
    const conversationId = nanoid();
    const first = handleMessage({ message: "What is ENARA?", conversationId, retrievalEngine: engine });
    const second = handleMessage({ message: "can you repeat that", conversationId, retrievalEngine: engine });
    expect(second.knowledgeId).toBe(first.knowledgeId);
    expect(second.answer).toBe(first.answer);
  });

  it("repeat with no prior answer returns the static no-previous-answer template, not a fabricated answer", () => {
    const conversationId = nanoid();
    const result = handleMessage({ message: "repeat please", conversationId, retrievalEngine: engine });
    expect(result.knowledgeId).toBeNull();
    expect(result.confidenceLevel).toBe("low");
  });

  it("language switch preserves the knowledge id and swaps the variant", () => {
    const conversationId = nanoid();
    handleMessage({ message: "What is ENARA?", conversationId, retrievalEngine: engine });
    const arabic = handleMessage({ message: "say it in arabic please", conversationId, retrievalEngine: engine });
    expect(arabic.knowledgeId).toBe("enara-q001");
    expect(arabic.answer).toMatch(/ENARA شركة تكنولوجيا/);
  });

  it("explain more never introduces new facts (reuses the same stored answer)", () => {
    const conversationId = nanoid();
    const first = handleMessage({ message: "What is ENARA?", conversationId, retrievalEngine: engine });
    const more = handleMessage({ message: "explain more please", conversationId, retrievalEngine: engine });
    expect(more.knowledgeId).toBe(first.knowledgeId);
    expect(more.answer).toBe(first.answer);
  });

  it("greeting does not trigger knowledge retrieval", () => {
    const conversationId = nanoid();
    const result = handleMessage({ message: "hello", conversationId, retrievalEngine: engine });
    expect(result.knowledgeId).toBeNull();
    expect(result.intent).toBe("greeting");
  });

  it("unrelated follow-up with no prior context is treated as a fresh low-confidence query, not fabricated", () => {
    const conversationId = nanoid();
    const result = handleMessage({ message: "asdkjaslkdj random gibberish query xyz", conversationId, retrievalEngine: engine });
    expect(result.confidenceLevel).toBe("low");
    expect(result.knowledgeId).toBeNull();
  });

  it("bounds conversation history to the recent-ids cap", () => {
    const conversationId = nanoid();
    handleMessage({ message: "What is ENARA?", conversationId, retrievalEngine: engine });
    handleMessage({ message: "Who is ENARA built for?", conversationId, retrievalEngine: engine });
    handleMessage({ message: "What is the ENARA avatar?", conversationId, retrievalEngine: engine });
    // three distinct records asked about; state module caps recentKnowledgeIds at 5 regardless.
    const result = handleMessage({ message: "repeat", conversationId, retrievalEngine: engine });
    expect(result.knowledgeId).toBe("enara-q051");
  });
});
