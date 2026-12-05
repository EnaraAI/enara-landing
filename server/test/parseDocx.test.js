import { describe, it, expect } from "vitest";
import { parseQaText } from "../src/knowledge/parseDocx.js";
import { validateRawRecords, stableId } from "../src/knowledge/validate.js";

const SAMPLE = `ENARA — 200 Questions & Answers
1. What is ENARA?
Answer: ENARA is an AI-native education technology company.
2. What does ENARA do?
Answer: ENARA helps institutions use AI.
`;

describe("parseQaText", () => {
  it("extracts the title and both records", () => {
    const { title, records, malformed } = parseQaText(SAMPLE);
    expect(title).toBe("ENARA — 200 Questions & Answers");
    expect(records).toHaveLength(2);
    expect(malformed).toHaveLength(0);
  });

  it("preserves original question numbering", () => {
    const { records } = parseQaText(SAMPLE);
    expect(records[0].questionNumber).toBe(1);
    expect(records[1].questionNumber).toBe(2);
  });

  it("keeps question and answer text intact", () => {
    const { records } = parseQaText(SAMPLE);
    expect(records[0].question).toBe("What is ENARA?");
    expect(records[0].answer).toBe("ENARA is an AI-native education technology company.");
  });

  it("flags a question with no following answer as malformed", () => {
    const text = `1. What is ENARA?\n2. What does ENARA do?\nAnswer: It helps institutions.\n`;
    const { malformed } = parseQaText(text);
    expect(malformed.some((m) => m.reason === "question_without_answer")).toBe(true);
  });

  it("flags an answer with no preceding question as malformed", () => {
    const text = `Answer: orphaned answer\n1. What is ENARA?\nAnswer: real answer\n`;
    const { malformed } = parseQaText(text);
    expect(malformed.some((m) => m.reason === "answer_without_question")).toBe(true);
  });
});

describe("validateRawRecords", () => {
  it("reports a clean report for well-formed unique records", () => {
    const { records, malformed } = parseQaText(SAMPLE);
    const report = validateRawRecords(records, malformed);
    expect(report.recordCount).toBe(2);
    expect(report.issues.filter((i) => i.type !== "unexpected_record_count")).toHaveLength(0);
  });

  it("detects duplicate question numbers", () => {
    const records = [
      { questionNumber: 1, question: "A?", answer: "a" },
      { questionNumber: 1, question: "B?", answer: "b" },
    ];
    const report = validateRawRecords(records, []);
    expect(report.issues.some((i) => i.type === "duplicate_question_number")).toBe(true);
  });

  it("detects empty questions and answers", () => {
    const records = [{ questionNumber: 1, question: "", answer: "" }];
    const report = validateRawRecords(records, []);
    expect(report.issues.some((i) => i.type === "empty_question")).toBe(true);
    expect(report.issues.some((i) => i.type === "empty_answer")).toBe(true);
  });

  it("detects numbering gaps", () => {
    const records = [
      { questionNumber: 1, question: "A?", answer: "a" },
      { questionNumber: 3, question: "C?", answer: "c" },
    ];
    const report = validateRawRecords(records, []);
    const gapIssue = report.issues.find((i) => i.type === "numbering_gap");
    expect(gapIssue.missing).toEqual([2]);
  });
});

describe("stableId", () => {
  it("generates zero-padded ids", () => {
    expect(stableId(1)).toBe("enara-q001");
    expect(stableId(42)).toBe("enara-q042");
    expect(stableId(200)).toBe("enara-q200");
  });
});
