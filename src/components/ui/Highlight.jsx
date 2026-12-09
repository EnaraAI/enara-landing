// Colours the brand keywords in a heading blue: Enara, MENA, school(s),
// tutor(s) and AI. Used on headings only, so the colour stays an accent.
// Non-string children (already-built JSX) pass through unchanged.
const KEYWORDS = /\b(Enara|MENA|schools?|tutors?|AI)\b/gi;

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
