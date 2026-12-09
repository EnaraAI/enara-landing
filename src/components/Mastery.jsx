import { ChevronRight } from "lucide-react";
import Container from "./ui/Container.jsx";
import { Link } from "../router.jsx";
import useReveal from "../hooks/useReveal.js";
import { useContent } from "../data/index.js";
import Highlight from "./ui/Highlight.jsx";

export default function Mastery() {
  const { mastery } = useContent();
  const { ref, visible } = useReveal();

  return (
    <section id="evidence" className="bg-white pb-24 sm:pb-32" ref={ref}>
      <Container className="max-w-[1360px]">
        <div
          className={`reveal flex flex-col items-center gap-10 rounded-panel bg-mist px-5 py-16 text-center sm:rounded-stage sm:px-12 sm:py-20 ${
            visible ? "is-visible" : ""
          }`}
        >
          <div className="flex max-w-3xl flex-col items-center gap-5">
            <h2 className="text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] text-ink sm:text-6xl">
              <Highlight>{mastery.heading}</Highlight>
            </h2>
            <p className="max-w-xl text-lg leading-relaxed text-muted">{mastery.body}</p>
            <Link
              to={mastery.link.to}
              className="inline-flex items-center gap-0.5 text-[17px] font-semibold text-primary hover:text-primary-dark"
            >
              {mastery.link.label}
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>

          <figure className="w-full max-w-3xl rounded-3xl bg-white p-6 text-start shadow-float sm:p-8">
            <figcaption className="flex items-center justify-between text-[15px]">
              <strong className="text-ink">{mastery.student}</strong>
              <span className="text-sm text-slate-400">{mastery.sampleLabel}</span>
            </figcaption>
            <ul className="mt-6 flex flex-col gap-5">
              {mastery.rows.map((row) => (
                <li key={row.skill} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-4 text-[15px]">
                    <span className="text-ink">{row.skill}</span>
                    <strong className={row.statusTone}>{row.status}</strong>
                  </div>
                  <div
                    className="h-2.5 rounded-full bg-slate-100"
                    role="meter"
                    aria-label={`${row.skill} mastery`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={row.value}
                  >
                    <div className={`h-2.5 rounded-full ${row.bar}`} style={{ width: `${row.value}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </figure>
        </div>
      </Container>
    </section>
  );
}
