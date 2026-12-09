import Highlight from "./Highlight.jsx";

export default function SectionHeading({
  eyebrow,
  heading,
  body,
  align = "left",
  onDark = false,
}) {
  const alignClass = align === "center" ? "text-center items-center" : "text-start items-start";
  return (
    <div className={`flex flex-col gap-4 ${alignClass}`}>
      {eyebrow && (
        <span
          className={`font-mono text-xs font-semibold uppercase tracking-[0.14em] ${
            onDark ? "text-primary-100" : "text-primary"
          }`}
        >
          {eyebrow}
        </span>
      )}
      <h2
        className={`text-3xl font-bold tracking-tight sm:text-4xl ${
          onDark ? "text-white" : "text-ink"
        } max-w-2xl`}
      >
        <Highlight onDark={onDark}>{heading}</Highlight>
      </h2>
      {body && (
        <p className={`max-w-2xl text-base leading-relaxed sm:text-lg ${onDark ? "text-white/75" : "text-slate-600"}`}>
          {body}
        </p>
      )}
    </div>
  );
}
