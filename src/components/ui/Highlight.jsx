// Colours the brand keywords in a heading blue: Enara, MENA, school(s),
// tutor(s) and AI, and their Arabic forms (إنارة، الشرق الأوسط وشمال أفريقيا،
// مدرسة/مدارس، المعلّم الذكي، الذكاء الاصطناعي). Arabic matches take the whole
// word, prefixes included (لمدرستك، بالذكاء الاصطناعي), so letters that join
// are never split across two colours. Used on headings only, so the colour
// stays an accent. Non-string children (already-built JSX) pass through.
const L = "[\\p{L}\\p{M}]*";
const KEYWORDS = new RegExp(
  [
    "\\b(?:Enara|MENA|schools?|tutors?|AI)\\b",
    `${L}إنارة${L}`,
    `${L}الشرق الأوسط وشمال أفريقيا`,
    `${L}(?:مدرس[ةت]|مدارس)${L}`,
    `${L}معلّم (?:ال)?ذكي`,
    `${L}الذكاء الاصطناعي`,
  ]
    .map((p) => `(?:${p})`)
    .join("|")
    .replace(/^/, "(")
    .replace(/$/, ")"),
  "giu",
);

export default function Highlight({ children, onDark = false }) {
  if (typeof children !== "string") return children;
  const tone = onDark ? "text-primary-light" : "text-primary";
  return children.split(KEYWORDS).map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className={tone}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}
