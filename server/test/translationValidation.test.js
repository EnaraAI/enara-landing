import { describe, it, expect } from "vitest";
import {
  validateArabiziField,
  validateNumberConsistency,
  validateRecordTranslations,
  sanitizeArabiziFallback,
} from "../src/knowledge/translationValidation.js";

describe("validateArabiziField", () => {
  it("passes clean latin-only arabizi text", () => {
    expect(validateArabiziField("q", "eh hya enara?")).toHaveLength(0);
  });

  it("flags arabic script characters inside an arabizi field", () => {
    const issues = validateArabiziField("q", "eh hya ENARA إيه؟");
    expect(issues.some((i) => i.type === "arabic_script_in_arabizi")).toBe(true);
  });

  it("flags an empty arabizi field", () => {
    expect(validateArabiziField("q", "")).toEqual([{ type: "empty_field", field: "q" }]);
  });
});

describe("validateNumberConsistency", () => {
  it("does not flag numbers that exist in the source", () => {
    const issues = validateNumberConsistency("Available 24/7 for support.", "متاح 24/7 للدعم.", "answer");
    expect(issues).toHaveLength(0);
  });

  it("flags a number introduced only in the translation", () => {
    const issues = validateNumberConsistency("Available for support.", "متاح 24/7 للدعم.", "answer");
    expect(issues.some((i) => i.type === "number_introduced_in_translation")).toBe(true);
  });
});

describe("sanitizeArabiziFallback", () => {
  it("strips any arabic-script characters and leaves latin text clean", () => {
    const dirty = "El ma3lomat مش fihash egaba";
    const clean = sanitizeArabiziFallback(dirty);
    expect(clean).not.toMatch(/[\u0600-\u06FF]/);
    expect(clean).toBe("El ma3lomat fihash egaba");
  });
});

describe("validateRecordTranslations", () => {
  const baseRecord = {
    id: "enara-q001",
    versions: {
      en: { question: "What is ENARA?", answer: "ENARA is an education technology company." },
      ar_eg: { question: "إيه هي ENARA؟", answer: "ENARA شركة تكنولوجيا تعليمية." },
      arabizi: { question: "eh hya enara?", answer: "ENARA sherkat technology ta3limeya." },
      code_switch: { question: "ENARA إيه بالظبط؟", answer: "ENARA عبارة عن education technology company." },
    },
  };

  it("passes a well-formed record with no issues", () => {
    const issues = validateRecordTranslations(baseRecord);
    expect(issues).toHaveLength(0);
  });

  it("flags a missing variant", () => {
    const record = { ...baseRecord, versions: { ...baseRecord.versions, arabizi: null } };
    const issues = validateRecordTranslations(record);
    expect(issues.some((i) => i.type === "missing_variant" && i.language === "arabizi")).toBe(true);
  });

  it("flags arabic script leaking into the arabizi variant", () => {
    const record = {
      ...baseRecord,
      versions: { ...baseRecord.versions, arabizi: { question: "eh hya enara?", answer: "ENARA شركة technology." } },
    };
    const issues = validateRecordTranslations(record);
    expect(issues.some((i) => i.type === "arabic_script_in_arabizi")).toBe(true);
  });
});
