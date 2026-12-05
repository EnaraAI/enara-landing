import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { detectConversationIntent } from "../src/conversation/intents.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

describe("detectConversationIntent", () => {
  it("recognizes short standalone commands", () => {
    expect(detectConversationIntent("help")).toBe("help");
    expect(detectConversationIntent("what can you do")).toBe("help");
    expect(detectConversationIntent("repeat that")).toBe("repeat");
    expect(detectConversationIntent("say that again")).toBe("repeat");
    expect(detectConversationIntent("explain more")).toBe("explainMore");
    expect(detectConversationIntent("make it shorter")).toBe("shorten");
    expect(detectConversationIntent("say it in arabic")).toBe("switchToArabic");
    expect(detectConversationIntent("hello")).toBe("greeting");
    expect(detectConversationIntent("thanks")).toBe("thanks");
    expect(detectConversationIntent("bye")).toBe("goodbye");
  });

  it("tolerates a leading please and trailing punctuation", () => {
    expect(detectConversationIntent("please repeat that")).toBe("repeat");
    expect(detectConversationIntent("help!")).toBe("help");
    expect(detectConversationIntent("explain more.")).toBe("explainMore");
  });

  it("returns null for empty input", () => {
    expect(detectConversationIntent("")).toBeNull();
    expect(detectConversationIntent("   ")).toBeNull();
  });

  // Regression test for a real bug: the "help" intent used to be a bare
  // substring match, so "How does ENARA help with fragmented educational
  // systems?" (an actual approved question) was hijacked into the static
  // help template instead of going to retrieval. Found via live browser
  // testing of the homepage avatar, not the eval harness — the eval
  // harness calls the retrieval engine directly and never exercises
  // intent detection at all, which is exactly why this slipped through.
  it("never classifies a real ENARA question containing a trigger word as a control intent", () => {
    const genuineQuestions = [
      "How does ENARA help with fragmented educational systems?",
      "How does ENARA help students who fall behind?",
      "Can ENARA help high-performing students too?",
      "How does ENARA help institutions make better decisions?",
      "Can ENARA help reduce manual grading?",
      "Can the AI Tutor help with homework?",
      "Can ENARA help teachers create questions faster?",
      "Can ENARA help identify students who need intervention?",
      "Can analytics help before final exam results?",
      "How does ENARA help teachers?",
      "How does ENARA help my school?",
    ];
    for (const q of genuineQuestions) {
      expect(detectConversationIntent(q), `expected "${q}" to not match a control intent`).toBeNull();
    }
  });

  // Full-corpus guard: if the real knowledge base has been built, verify
  // that none of its 200 stored questions are ever swallowed by a control
  // intent — the exact class of bug the fix above addresses. Skips
  // gracefully if the knowledge base hasn't been built yet in this
  // environment (npm run knowledge:build), rather than failing setup.
  it("never classifies any of the 200 real stored knowledge-base questions as a control intent", () => {
    const kbPath = path.resolve(__dirname, "../data/knowledge/knowledge-base.json");
    if (!existsSync(kbPath)) return;

    const kb = JSON.parse(readFileSync(kbPath, "utf-8"));
    const falsePositives = kb.records
      .map((r) => ({ id: r.id, question: r.versions.en.question, intent: detectConversationIntent(r.versions.en.question) }))
      .filter((r) => r.intent !== null);

    expect(falsePositives, JSON.stringify(falsePositives)).toEqual([]);
  });
});
