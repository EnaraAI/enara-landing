import { ArrowDown, ArrowRight, Check, RotateCcw, User } from "lucide-react";
import FractionBars from "../visuals/FractionBars.jsx";
import avatarPhoto from "../../assets/enara-avatar-tutor.jpg";

// Product close-ups for the content pages. Each one is drawn from data in
// src/data/pages.js. Anything showing student data is marked "Sample".

const speakers = {
  student: "Student",
  tutor: "Tutor",
  you: "You",
  enara: "Enara",
};

function Frame({ title, sample, children, className = "" }) {
  return (
    <figure className={`w-full rounded-3xl bg-white p-5 text-left shadow-float sm:p-7 ${className}`}>
      {(title || sample) && (
        <figcaption className="mb-5 flex items-center justify-between gap-4 text-[15px]">
          <strong className="text-ink">{title}</strong>
          {sample && <span className="text-sm text-slate-400">Sample</span>}
        </figcaption>
      )}
      {children}
    </figure>
  );
}

function Chat({ v }) {
  return (
    <Frame title={v.title} sample={v.sample}>
      <ul className="flex flex-col gap-3">
        {v.messages.map((m, i) => {
          const mine = m.from === "student" || m.from === "you";
          const arabic = m.lang === "ar";
          return (
            <li key={i} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-3 ${
                  mine ? "rounded-br-md bg-primary text-white" : "rounded-bl-md bg-mist text-ink"
                }`}
              >
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] opacity-70">
                  {speakers[m.from]}
                </p>
                <p
                  lang={m.lang}
                  dir={arabic ? "rtl" : undefined}
                  className={`mt-1 leading-snug ${arabic ? "font-arabic text-[17px]" : "text-[15px]"}`}
                >
                  {m.text}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </Frame>
  );
}

function Chips({ v }) {
  return (
    <Frame title={v.title} sample={v.sample}>
      <ul className="flex flex-wrap gap-2.5">
        {v.chips.map((chip) => (
          <li key={chip} className="rounded-full bg-primary-50 px-4 py-2 text-[15px] font-semibold text-primary-dark">
            {chip}
          </li>
        ))}
      </ul>
      {v.note && <p className="mt-5 text-sm text-muted">{v.note}</p>}
    </Frame>
  );
}

function Timeline({ v }) {
  const last = v.steps.length - 1;
  return (
    <Frame title={v.title} sample={v.sample}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-3">
        {v.steps.map((step, i) => (
          <li key={step} className="flex items-center gap-2">
            <span
              className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${
                i === last ? "bg-primary text-white" : "bg-primary-50 text-primary-dark"
              }`}
            >
              {step}
            </span>
            {i < last && <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />}
          </li>
        ))}
      </ol>
      {v.note && <p className="mt-5 text-sm leading-relaxed text-muted">{v.note}</p>}
    </Frame>
  );
}

function Table({ v }) {
  return (
    <Frame title={v.title} sample={v.sample}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[320px] text-left text-[14px]">
          <thead>
            <tr className="border-b border-line text-muted">
              {v.columns.map((c) => (
                <th key={c} scope="col" className="pb-2.5 pr-3 font-semibold">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {v.rows.map((row) => (
              <tr key={row.join("|")} className="border-b border-line/70 last:border-0">
                {row.map((cell, i) => (
                  <td
                    key={i}
                    className={`py-3 pr-3 ${i === row.length - 1 ? "font-semibold text-primary-dark" : "text-ink"}`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Frame>
  );
}

function Settings({ v }) {
  return (
    <Frame title={v.title} sample={v.sample}>
      <dl className="flex flex-col">
        {v.rows.map(([key, value]) => (
          <div key={key} className="flex items-center justify-between gap-4 border-b border-line/70 py-3 last:border-0">
            <dt className="text-[15px] text-muted">{key}</dt>
            <dd className="text-right text-[15px] font-semibold text-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </Frame>
  );
}

function List({ v }) {
  return (
    <Frame title={v.title} sample={v.sample}>
      <ul className="flex flex-col gap-3.5">
        {v.items.map((item) => (
          <li key={item} className="flex gap-3 text-[15px] leading-snug text-ink">
            <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-primary-50">
              <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            </span>
            {item}
          </li>
        ))}
      </ul>
    </Frame>
  );
}

function Bars({ v }) {
  return (
    <Frame title={v.title} sample={v.sample}>
      <ul className="flex flex-col gap-5">
        {v.rows.map((row) => (
          <li key={row.label} className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-4 text-[15px]">
              <span className="text-ink">{row.label}</span>
              <strong className="text-ink">{row.status}</strong>
            </div>
            <div
              className="h-2.5 rounded-full bg-slate-100"
              role="meter"
              aria-label={row.label}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={row.value}
            >
              <div
                className={`h-2.5 rounded-full ${row.value >= 70 ? "bg-primary" : row.value >= 50 ? "bg-primary-light" : "bg-slate-300"}`}
                style={{ width: `${row.value}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

function Fraction({ v }) {
  return (
    <Frame title={v.title}>
      <FractionBars />
      {v.note && <p className="mt-4 text-sm text-muted">{v.note}</p>}
    </Frame>
  );
}

function Faces({ v }) {
  return (
    <Frame title={v.title} sample>
      <div className="mb-4 flex gap-2">
        {["All", "Women", "Men"].map((f, i) => (
          <span
            key={f}
            className={`rounded-full px-3 py-1 text-sm font-semibold ${
              i === 0 ? "bg-ink text-white" : "bg-mist text-muted"
            }`}
          >
            {f}
          </span>
        ))}
      </div>
      <ul className="grid grid-cols-3 gap-3">
        <li className="relative aspect-square overflow-hidden rounded-2xl ring-2 ring-primary ring-offset-2">
          <img src={avatarPhoto} alt="" className="h-full w-full object-cover object-[50%_18%]" loading="lazy" />
        </li>
        {[0, 1, 2, 3, 4].map((i) => (
          <li key={i} className="flex aspect-square items-center justify-center rounded-2xl bg-primary-50">
            <User className="h-8 w-8 text-primary-soft" aria-hidden="true" />
          </li>
        ))}
      </ul>
      {v.note && <p className="mt-4 text-sm text-muted">{v.note}</p>}
    </Frame>
  );
}

function Photo({ v }) {
  return (
    <div className="relative mx-auto aspect-[4/5] w-full max-w-[420px] overflow-hidden rounded-[28px] bg-slate-200 shadow-float">
      <img src={avatarPhoto} alt={v.alt} className="h-full w-full object-cover object-[50%_18%]" />
      {v.caption && (
        <p className="absolute inset-x-4 bottom-4 rounded-2xl bg-white/90 px-4 py-3 text-[15px] font-semibold text-ink backdrop-blur">
          {v.caption}
        </p>
      )}
    </div>
  );
}

const loopSteps = [
  { n: "1", name: "Talk", line: "Student asks by voice or text, in Arabic or English" },
  { n: "2", name: "Try an approach", line: "Guiding questions, a worked example, or error analysis" },
  { n: "3", name: "Check", line: "Every explanation ends with a check question" },
  { n: "4", name: "Adapt", line: "Slows down when stuck; weak topics become review", accent: true },
  { n: "5", name: "Prove", line: "Every step is logged as evidence a teacher can check" },
];

function Loop() {
  return (
    <figure className="w-full rounded-3xl bg-white p-5 text-left shadow-float sm:p-7">
      <figcaption className="mb-5 text-[15px] font-semibold text-ink">Every answer changes what happens next</figcaption>
      <ol className="flex flex-col gap-2">
        {loopSteps.map((s, i) => (
          <li key={s.n} className="flex flex-col items-stretch gap-2">
            <div
              className={`rounded-2xl border px-4 py-3 ${
                s.accent ? "border-primary bg-primary-50" : "border-line bg-white"
              }`}
            >
              <p className="text-[15px] font-bold text-ink">
                <span className="font-mono text-primary">{s.n}</span> · {s.name}
              </p>
              <p className="mt-0.5 text-sm leading-snug text-muted">{s.line}</p>
            </div>
            {i < loopSteps.length - 1 && <ArrowDown className="mx-auto h-4 w-4 text-slate-400" aria-hidden="true" />}
          </li>
        ))}
      </ol>
      <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-primary-dark">
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        The evidence shapes the next turn, the next day and the next lesson.
      </p>
    </figure>
  );
}

const renderers = {
  chat: Chat,
  chips: Chips,
  timeline: Timeline,
  table: Table,
  settings: Settings,
  list: List,
  bars: Bars,
  fraction: Fraction,
  faces: Faces,
  photo: Photo,
  loop: Loop,
};

export default function Visual({ v }) {
  const Renderer = renderers[v.type];
  return Renderer ? <Renderer v={v} /> : null;
}
