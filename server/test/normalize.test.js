import { describe, it, expect } from "vitest";
import { normalizeEnglish, normalizeArabic, normalizeArabizi } from "../src/nlp/normalize.js";
import { detectLanguage } from "../src/nlp/detect.js";

describe("normalizeEnglish", () => {
  it("lowercases and strips punctuation", () => {
    expect(normalizeEnglish("What IS Enara?!")).toBe("what is enara");
  });

  it("corrects common enara misspellings", () => {
    expect(normalizeEnglish("what is enera")).toBe("what is enara");
    expect(normalizeEnglish("what is anara")).toBe("what is enara");
  });

  it("collapses repeated whitespace", () => {
    expect(normalizeEnglish("what   is    enara")).toBe("what is enara");
  });
});

describe("normalizeArabic", () => {
  it("removes diacritics", () => {
    expect(normalizeArabic("مَرْحَبًا")).toBe("مرحبا");
  });

  it("normalizes alef variants to bare alef", () => {
    expect(normalizeArabic("أنارا")).toContain("انارا");
    expect(normalizeArabic("إنارا")).toContain("انارا");
  });

  it("normalizes eastern arabic digits to western", () => {
    expect(normalizeArabic("٢٠٠")).toBe("200");
  });

  it("removes tatweel", () => {
    expect(normalizeArabic("مرحـــبا")).toBe("مرحبا");
  });
});

describe("normalizeArabizi", () => {
  it("collapses repeated letters", () => {
    expect(normalizeArabizi("eeeeh")).toBe("eeh");
  });

  it("lowercases and strips non-latin/non-digit characters", () => {
    expect(normalizeArabizi("Eh Hya ENARA?!")).toBe("eh hya enara");
  });
});

describe("detectLanguage", () => {
  it("detects plain english", () => {
    const d = detectLanguage("What is ENARA?");
    expect(d.primaryLanguage).toBe("en");
    expect(d.isCodeSwitched).toBe(false);
  });

  it("detects egyptian arabic script", () => {
    const d = detectLanguage("إيه هي ENARA؟");
    expect(d.primaryLanguage).toBe("ar-EG");
    expect(d.scripts).toContain("Arabic");
  });

  it("detects arabizi", () => {
    const d = detectLanguage("eh hya enara ya3ny");
    expect(d.primaryLanguage).toBe("arabizi");
    expect(d.containsArabizi).toBe(true);
  });

  it("detects code-switching when both scripts are present", () => {
    const d = detectLanguage("ENARA بتقدم إيه solutions للمؤسسات؟");
    expect(d.isCodeSwitched).toBe(true);
    expect(d.scripts).toEqual(expect.arrayContaining(["Arabic", "Latin"]));
  });

  it("never mutates the original text", () => {
    const original = "What IS ENARA?";
    detectLanguage(original);
    expect(original).toBe("What IS ENARA?");
  });
});
