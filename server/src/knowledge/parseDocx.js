import mammoth from "mammoth";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";

// Parses ENARA_200_Questions_and_Answers.docx into raw {questionNumber, question, answer}
// records. The source document uses one paragraph per line: a title, then
// alternating "N. Question text" and "Answer: answer text" paragraphs.
// This parser makes no assumption about a fixed record count — it reports
// whatever it finds so validation (validateKnowledgeSource) can decide.

const QUESTION_LINE = /^(\d+)\.\s+(.*)$/;
const ANSWER_LINE = /^Answer:\s*(.*)$/i;

function cleanWhitespace(text) {
  return text
    .replace(/\u00A0/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\s+([.,;:!?])/g, "$1")
    .trim();
}

export async function extractRawTextFromDocx(filePath) {
  const buffer = await readFile(filePath);
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}

export function sourceHashOf(rawText) {
  return createHash("sha256").update(rawText, "utf-8").digest("hex");
}

/**
 * Parses raw extracted text into ordered Q&A records.
 * Returns { records, malformed, title } where malformed lists any line that
 * did not fit the expected question/answer pattern.
 */
export function parseQaText(rawText) {
  const lines = rawText
    .split("\n")
    .map((l) => cleanWhitespace(l))
    .filter((l) => l.length > 0);

  const records = [];
  const malformed = [];
  let title = null;
  let pending = null;

  for (const line of lines) {
    const qMatch = line.match(QUESTION_LINE);
    const aMatch = line.match(ANSWER_LINE);

    if (qMatch) {
      if (pending) {
        malformed.push({ reason: "question_without_answer", questionNumber: pending.questionNumber, question: pending.question });
      }
      pending = { questionNumber: Number(qMatch[1]), question: qMatch[2].trim(), answer: null };
      continue;
    }

    if (aMatch) {
      if (!pending) {
        malformed.push({ reason: "answer_without_question", text: line });
        continue;
      }
      pending.answer = aMatch[1].trim();
      records.push(pending);
      pending = null;
      continue;
    }

    if (title === null && records.length === 0 && !pending) {
      title = line;
      continue;
    }

    malformed.push({ reason: "unrecognized_line", text: line });
  }

  if (pending) {
    malformed.push({ reason: "question_without_answer", questionNumber: pending.questionNumber, question: pending.question });
  }

  return { title, records, malformed };
}

export async function parseEnaraQaDocx(filePath) {
  const rawText = await extractRawTextFromDocx(filePath);
  const sourceHash = sourceHashOf(rawText);
  const { title, records, malformed } = parseQaText(rawText);
  return { title, records, malformed, sourceHash, rawText };
}
