import Container from "./ui/Container.jsx";
import useReveal from "../hooks/useReveal.js";
import { useContent } from "../data/index.js";
import Highlight from "./ui/Highlight.jsx";

// "Enara in numbers": four capability cards in a mist panel, in the same
// style as the Mastery section. Only capabilities go here; test counts and
// simulation results stay off the public site.

// Which of the 28 approach tiles show as in use (dark) or being tried (light).
// Decorative only.
const APPROACHES_ON = new Set([0, 1, 2, 5, 8, 9, 11, 15, 16, 19, 22, 23, 26]);
const APPROACHES_TRYING = new Set([3, 6, 10, 13, 17, 24]);

function Stat({ parts }) {
  return (
    <p className="text-5xl font-extrabold leading-none tracking-[-0.04em] sm:text-6xl">
      {parts.map((part, i) => (
        <span key={i} className={part.accent ? "text-primary" : "text-ink"}>
          {i > 0 ? " " : ""}
          {part.text}
        </span>
      ))}
    </p>
  );
}

function Card({ index, card, children }) {
  return (
    <li className="flex flex-col rounded-3xl bg-white p-6 text-start shadow-float sm:p-9">
      <span className="font-mono text-sm font-semibold text-primary">{String(index + 1).padStart(2, "0")}</span>
      <div className="mt-3">
        <Stat parts={card.stat} />
      </div>
      <h3 className="mt-6 text-2xl font-bold tracking-tight text-ink">{card.title}</h3>
      {card.body ? <p className="mt-2 text-[17px] leading-relaxed text-muted">{card.body}</p> : null}
      <div className="mt-8 flex flex-1 flex-col justify-end">{children}</div>
    </li>
  );
}

function LanguageSwitch({ labels }) {
  return (
    <div className="inline-flex w-fit rounded-full bg-slate-100 p-1" aria-hidden="true">
      <span className="rounded-full bg-primary px-7 py-2.5 text-[17px] font-semibold text-white">{labels[0]}</span>
      <span className="px-7 py-2.5 font-arabic text-[17px] font-semibold text-ink" lang="ar" dir="rtl">
        {labels[1]}
      </span>
    </div>
  );
}

function ApproachGrid({ note }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-7 gap-2 sm:grid-cols-[repeat(14,minmax(0,1fr))]" aria-hidden="true">
        {Array.from({ length: 28 }, (_, i) => (
          <span
            key={i}
            className={`aspect-square rounded-lg ${
              APPROACHES_ON.has(i) ? "bg-primary" : APPROACHES_TRYING.has(i) ? "bg-primary-light" : "bg-slate-100"
            }`}
          />
        ))}
      </div>
      <p className="text-[15px] text-muted">{note}</p>
    </div>
  );
}

function SkillBars({ rows, sampleLabel }) {
  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-4">
        {rows.map((row) => (
          <li key={row.skill} className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-4 text-[15px]">
              <span className="text-ink">{row.skill}</span>
              <strong className={row.statusTone}>{row.status}</strong>
            </div>
            <div
              className="h-2 rounded-full bg-slate-100"
              role="meter"
              aria-label={`${row.skill} mastery`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={row.value}
            >
              <div className={`h-2 rounded-full ${row.bar}`} style={{ width: `${row.value}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <span className="text-sm text-slate-400">{sampleLabel}</span>
    </div>
  );
}

function ConnectSteps({ steps }) {
  return (
    <ol className="relative grid grid-cols-3">
      <span className="absolute inset-x-[16.6%] top-3 h-1.5 rounded-full bg-slate-100" aria-hidden="true" />
      <span className="absolute start-[16.6%] top-3 h-1.5 w-[33.4%] rounded-full bg-primary" aria-hidden="true" />
      {steps.map((step, i) => (
        <li key={step} className="relative flex flex-col items-center gap-3 text-center">
          <span
            className={`h-7 w-7 rounded-full ${i < 2 ? "bg-primary" : "border-4 border-primary bg-white"}`}
            aria-hidden="true"
          />
          <span className="text-[15px] font-semibold text-ink">{step}</span>
        </li>
      ))}
    </ol>
  );
}

export default function Numbers() {
  const { numbers, mastery } = useContent();
  const { ref, visible } = useReveal(0.1);
  const [languages, approaches, skills, lms] = numbers.cards;

  return (
    <section id="numbers" className="bg-white pb-24 sm:pb-32" ref={ref}>
      <Container className="max-w-[1360px]">
        <div
          className={`reveal flex flex-col items-center gap-12 rounded-panel bg-mist px-5 py-16 text-center sm:rounded-stage sm:px-12 sm:py-20 ${
            visible ? "is-visible" : ""
          }`}
        >
          <div className="flex max-w-3xl flex-col items-center gap-5">
            <p className="text-[17px] font-semibold text-primary">{numbers.eyebrow}</p>
            <h2 className="text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] text-ink sm:text-6xl">
              <Highlight>{numbers.heading}</Highlight>
            </h2>
            <p className="max-w-xl text-lg leading-relaxed text-muted">{numbers.body}</p>
          </div>

          <ul className="grid w-full max-w-5xl gap-6 md:grid-cols-2">
            <Card index={0} card={languages}>
              <LanguageSwitch labels={languages.switchLabels} />
            </Card>
            <Card index={1} card={approaches}>
              <ApproachGrid note={approaches.note} />
            </Card>
            <Card index={2} card={skills}>
              <SkillBars rows={mastery.rows} sampleLabel={mastery.sampleLabel} />
            </Card>
            <Card index={3} card={lms}>
              <ConnectSteps steps={lms.steps} />
            </Card>
          </ul>
        </div>
      </Container>
    </section>
  );
}
