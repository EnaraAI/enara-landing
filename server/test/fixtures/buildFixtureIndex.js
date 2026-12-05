import { normalizeForRetrieval } from "../../src/nlp/normalize.js";
import { charNgramVector } from "../../src/nlp/charNgram.js";
import { tokenize, buildWordDf } from "../../src/nlp/wordTfidf.js";
import { buildBm25Index } from "../../src/nlp/bm25.js";
import { extractEntities } from "../../src/nlp/entities.js";
import { normalizeEnglish } from "../../src/nlp/normalize.js";

// Small, self-contained fixture knowledge base for retrieval/conversation
// tests — independent of the real 200-question document so these tests
// stay stable even as the real knowledge base grows.
export const FIXTURE_RECORDS = [
  {
    id: "enara-q001",
    questionNumber: 1,
    category: "company_overview",
    source: "ENARA_200_Questions_and_Answers.docx",
    versions: {
      en: { question: "What is ENARA?", answer: "ENARA is an AI-native education technology company building infrastructure for schools." },
      ar_eg: { question: "إيه هي ENARA؟", answer: "ENARA شركة تكنولوجيا تعليمية قائمة على الذكاء الاصطناعي." },
      arabizi: { question: "eh hya enara?", answer: "ENARA sherkat technology ta3limeya mabneya 3ala AI." },
      code_switch: { question: "ENARA إيه بالظبط؟", answer: "ENARA عبارة عن education technology company." },
    },
    aliases: {
      en: ["what's enara", "define enara", "tell me about enara"],
      ar_eg: ["ايه هي انارا"],
      arabizi: ["eih hya enara", "ya3ny eh enara"],
      code_switch: ["ENARA يعني ايه"],
    },
    entities: ["enara"],
  },
  {
    id: "enara-q004",
    questionNumber: 4,
    category: "company_overview",
    source: "ENARA_200_Questions_and_Answers.docx",
    versions: {
      en: { question: "Who is ENARA built for?", answer: "ENARA is built for schools, universities, training providers, educators, and students." },
      ar_eg: { question: "ENARA اتعملت لمين؟", answer: "ENARA اتعملت للمدارس والجامعات ومقدمي التدريب." },
      arabizi: { question: "enara etsana3et le meen?", answer: "ENARA etsana3et lel madares w el gam3at." },
      code_switch: { question: "ENARA built لمين بالظبط؟", answer: "ENARA مبنية لـschools وuniversities." },
    },
    aliases: {
      en: ["who is enara for", "enara target users"],
      ar_eg: ["ENARA لمين"],
      arabizi: ["enara le meen", "meen byesta5dem enara"],
      code_switch: [],
    },
    entities: ["enara", "school", "university", "teacher"],
  },
  {
    id: "enara-q051",
    questionNumber: 51,
    category: "avatar_and_interaction",
    source: "ENARA_200_Questions_and_Answers.docx",
    versions: {
      en: { question: "What is the ENARA avatar?", answer: "The ENARA avatar is a visual and voice interface for interacting with the AI tutoring system." },
      ar_eg: { question: "إيه هو أفاتار ENARA؟", answer: "أفاتار ENARA هو واجهة مرئية وصوتية للتفاعل مع نظام المعلم الذكي." },
      arabizi: { question: "eh howa el avatar bta3 ENARA?", answer: "El avatar bta3 ENARA howa wag-ha mar2eya w sawteya." },
      code_switch: { question: "الـavatar بتاع ENARA بيعمل إيه؟", answer: "الـavatar بتاع ENARA عبارة عن visual وvoice interface." },
    },
    aliases: {
      en: ["what is the avatar", "tell me about the enara avatar"],
      ar_eg: ["الأفاتار بتاع ENARA ايه"],
      arabizi: ["eh el avatar bta3 enara"],
      code_switch: [],
    },
    entities: ["enara", "avatar", "tutor"],
  },
];

function buildRetrievalDocsForRecord(record) {
  const docs = [];
  const push = (text, language) => {
    if (!text) return;
    const normalized = normalizeForRetrieval(text);
    if (!normalized) return;
    docs.push({ knowledgeId: record.id, language, originalText: text, normalizedText: normalized, tokens: tokenize(normalized) });
  };
  push(record.versions.en.question, "en");
  for (const a of record.aliases.en) push(a, "en");
  for (const lang of ["ar_eg", "arabizi", "code_switch"]) {
    if (record.versions[lang]?.question) push(record.versions[lang].question, lang);
    for (const a of record.aliases[lang] || []) push(a, lang);
  }
  return docs;
}

export function buildFixtureKnowledgeAndIndex(records = FIXTURE_RECORDS) {
  const withEntities = records.map((r) => ({
    ...r,
    entities: r.entities || extractEntities(normalizeEnglish(`${r.versions.en.question} ${r.versions.en.answer}`)),
  }));

  const knowledgeBase = { recordCount: withEntities.length, records: withEntities };

  const allDocs = withEntities.flatMap(buildRetrievalDocsForRecord);
  const wordDfIndex = buildWordDf(allDocs.map((d) => ({ id: d.knowledgeId, tokens: d.tokens })));
  const bm25Index = buildBm25Index(allDocs.map((d, i) => ({ id: String(i), tokens: d.tokens })));
  const documents = allDocs.map((d) => ({
    knowledgeId: d.knowledgeId,
    language: d.language,
    originalText: d.originalText,
    normalizedText: d.normalizedText,
    charNgramVector: Object.fromEntries(charNgramVector(d.normalizedText, 3)),
  }));

  return { knowledgeBase, retrievalIndex: { wordDfIndex, bm25Index, documents } };
}
