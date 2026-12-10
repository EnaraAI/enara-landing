import { BookOpen, Check, ChevronRight, FileText, Mic } from "lucide-react";
import Container from "./ui/Container.jsx";
import Highlight from "./ui/Highlight.jsx";
import useReveal from "../hooks/useReveal.js";
import { useContent } from "../data/index.js";
import tutorImage from "../assets/enara-tutor-intro.jpg";

// "How it works" in three steps. Each step has a small looping visual made
// in CSS (keyframes in index.css, all prefixed hiw-). The loops start only
// once a step scrolls into view, and only when the visitor has not asked for
// reduced motion; otherwise each visual shows its finished, still state.

function UploadVisual({ v }) {
  return (
    <div className="relative h-full">
      <div className="hiw-file absolute inset-x-0 top-1 z-10 mx-auto flex w-fit items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-sm font-semibold text-ink shadow-float">
        <FileText className="h-4 w-4 text-primary" aria-hidden="true" />
        {v.file}
        <span className="rounded bg-primary-50 px-1.5 py-0.5 font-mono text-[10px] text-primary">{v.fileType}</span>
      </div>
      <div className="absolute inset-x-0 top-12 rounded-2xl border border-line bg-white p-3.5">
        <div className="flex items-center gap-2 text-sm font-bold text-ink">
          <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
          {v.course}
        </div>
        <ul className="mt-2.5 flex flex-col gap-1.5 text-[13px] text-muted">
          {v.lessons.map((l) => (
            <li key={l} className="truncate rounded-lg bg-mist px-3 py-1.5">
              {l}
            </li>
          ))}
          <li className="hiw-newrow flex items-center justify-between gap-2 rounded-lg bg-primary-50 px-3 py-1.5 font-semibold text-primary-dark">
            <span className="flex min-w-0 items-center gap-2">
              <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{v.file}</span>
            </span>
            <span className="flex shrink-0 items-center gap-1 text-xs">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              {v.added}
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}

function ChatVisual({ v, question, answer }) {
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center gap-3">
        <img
          src={tutorImage}
          alt={v.tutorImageAlt}
          className="hiw-ring h-11 w-11 rounded-full object-cover ring-2 ring-primary/30"
          width="44"
          height="44"
        />
        <span className="text-sm font-bold text-ink">{v.tutorName}</span>
        <span className="hiw-speak flex h-4 items-end gap-[3px]" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="h-full w-[3px] origin-bottom rounded-full bg-primary" style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </span>
      </div>

      <div className="hiw-student ms-auto max-w-[85%] rounded-2xl rounded-se-md bg-primary px-3.5 py-2.5 text-white">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-white/75">
          <Mic className="h-3 w-3" aria-hidden="true" />
          {v.voice}
        </span>
        <p lang="ar" dir="rtl" className="mt-1 font-arabic text-[15px] leading-snug">
          {question}
        </p>
      </div>

      <div className="relative">
        <div className="hiw-typing absolute start-0 top-0 flex gap-1 rounded-2xl rounded-ss-md bg-mist px-3.5 py-3" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span key={i} className="hiw-dot h-1.5 w-1.5 rounded-full bg-muted" style={{ animationDelay: `${i * 0.18}s` }} />
          ))}
        </div>
        <p className="hiw-tutor w-fit max-w-[85%] rounded-2xl rounded-ss-md bg-mist px-3.5 py-2.5 text-[14px] leading-snug text-ink">
          {answer}
        </p>
      </div>
    </div>
  );
}

const TONES = {
  on: { bar: "bg-primary", chip: "bg-primary-50 text-primary" },
  help: { bar: "bg-primary-light", chip: "bg-amber-50 text-amber-800" },
  again: { bar: "bg-slate-300", chip: "bg-slate-100 text-ink" },
};

function ClassVisual({ v }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 text-sm">
        <strong className="truncate text-ink">{v.classTitle}</strong>
        <span className="shrink-0 text-xs text-slate-400">{v.sample}</span>
      </div>
      <ul className="mt-4 flex flex-col gap-3.5">
        {v.students.map((s, i) => (
          <li key={s.name} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-3 text-[13px]">
              <span className="font-semibold text-ink">{s.name}</span>
              <span
                className={`hiw-chip rounded-full px-2 py-0.5 text-[11px] font-semibold ${TONES[s.tone].chip}`}
                style={{ animationDelay: `${i * 0.25}s` }}
              >
                {s.status}
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-100">
              <div
                className={`hiw-bar h-2 rounded-full ${TONES[s.tone].bar}`}
                style={{ width: `${s.value}%`, animationDelay: `${i * 0.25}s` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Step({ index, step, children }) {
  const { ref, visible } = useReveal(0.3);
  return (
    <li
      ref={ref}
      className={`reveal flex flex-col gap-6 rounded-panel bg-mist p-5 sm:p-6 ${visible ? "is-visible hiw-play" : ""}`}
      style={{ transitionDelay: visible ? `${index * 120}ms` : "0ms" }}
    >
      <div className="h-[244px] overflow-hidden rounded-3xl bg-white p-4 shadow-float" aria-hidden="true">
        {children}
      </div>
      <div className="flex flex-col gap-2 px-1 pb-2">
        <span className="font-mono text-sm font-semibold text-primary">{String(index + 1).padStart(2, "0")}</span>
        <h3 className="text-xl font-bold tracking-tight text-ink">{step.title}</h3>
        <p className="text-[17px] leading-relaxed text-muted">{step.body}</p>
      </div>
    </li>
  );
}

export default function HowItWorks() {
  const { howItWorks, tutorShowcase } = useContent();
  const { ref, visible } = useReveal();
  const v = howItWorks.visuals;

  return (
    <section id="how" aria-labelledby="how-heading" className="bg-white pb-24 sm:pb-32">
      <Container>
        <div
          ref={ref}
          className={`reveal flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between ${visible ? "is-visible" : ""}`}
        >
          <div className="flex flex-col gap-4">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              {howItWorks.eyebrow}
            </span>
            <h2
              id="how-heading"
              className="max-w-3xl text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] text-ink sm:text-6xl"
            >
              <Highlight>{howItWorks.heading}</Highlight>
            </h2>
          </div>
          <a
            href="#avatar"
            className="inline-flex shrink-0 items-center gap-0.5 text-[17px] font-semibold text-primary hover:text-primary-dark"
          >
            {howItWorks.liveCta}
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </a>
        </div>

        <ol className="mt-14 grid gap-6 lg:grid-cols-3">
          <Step index={0} step={howItWorks.steps[0]}>
            <UploadVisual v={v} />
          </Step>
          <Step index={1} step={howItWorks.steps[1]}>
            <ChatVisual v={v} question={tutorShowcase.question} answer={tutorShowcase.answer} />
          </Step>
          <Step index={2} step={howItWorks.steps[2]}>
            <ClassVisual v={v} />
          </Step>
        </ol>
      </Container>
    </section>
  );
}
