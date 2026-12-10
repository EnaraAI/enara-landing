import { ArrowRight, ChevronRight } from "lucide-react";
import Container from "./ui/Container.jsx";
import Highlight from "./ui/Highlight.jsx";
import useReveal from "../hooks/useReveal.js";
import { useContent } from "../data/index.js";

// "Why Enara": a plain stats band. Figures marked `tested` come from a
// controlled experiment with simulated students; the footnote says so on screen.
export default function WhyNumbers() {
  const { whyNumbers } = useContent();
  const { ref, visible } = useReveal();

  return (
    <section id="why" aria-labelledby="why-heading" className="bg-white pb-24 sm:pb-32" ref={ref}>
      <Container className={`reveal ${visible ? "is-visible" : ""}`}>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-4">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              {whyNumbers.eyebrow}
            </span>
            <h2
              id="why-heading"
              className="max-w-3xl text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] text-ink sm:text-6xl"
            >
              <Highlight>{whyNumbers.heading}</Highlight>
            </h2>
          </div>
          <a
            href="#avatar"
            className="inline-flex shrink-0 items-center gap-0.5 text-[17px] font-semibold text-primary hover:text-primary-dark"
          >
            {whyNumbers.liveCta}
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </a>
        </div>

        <dl className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {whyNumbers.stats.map((stat, i) => (
            <div
              key={stat.label}
              className="flex flex-col gap-3 border-t border-line pt-6 transition-all duration-700 ease-out motion-reduce:transition-none"
              style={{
                transitionDelay: visible ? `${i * 90}ms` : "0ms",
                opacity: visible ? 1 : 0,
                transform: visible ? "none" : "translateY(12px)",
              }}
            >
              <dt className="order-2 max-w-[17rem] text-[17px] leading-relaxed text-muted">{stat.label}</dt>
              <dd className="order-1 flex flex-wrap items-baseline gap-x-2.5 font-extrabold tabular-nums tracking-[-0.04em] text-primary">
                {stat.from ? (
                  <>
                    <span dir="ltr" className="text-3xl text-primary-soft lg:text-[2.1rem]">
                      {stat.from}
                    </span>
                    <ArrowRight className="h-6 w-6 shrink-0 self-center text-primary-soft" aria-hidden="true" />
                    <span dir="ltr" className="text-6xl lg:text-[3.6rem]">
                      {stat.to}
                    </span>
                  </>
                ) : stat.compare ? (
                  <>
                    <span dir="ltr" className="text-6xl lg:text-[3.3rem]">
                      {stat.value}
                    </span>
                    <span className="self-center text-base font-semibold tracking-normal text-primary-soft">{stat.vs}</span>
                    <span dir="ltr" className="text-3xl text-primary-soft lg:text-[1.9rem]">
                      {stat.compare}
                    </span>
                  </>
                ) : (
                  <span dir="ltr" className="text-6xl lg:text-[3.6rem]">
                    {stat.value}
                  </span>
                )}
                {stat.tested && (
                  <span className="-ms-1.5 self-start text-2xl font-bold text-primary-soft" aria-hidden="true">
                    *
                  </span>
                )}
              </dd>
            </div>
          ))}
        </dl>

        <p className="mt-12 text-sm leading-relaxed text-muted">{whyNumbers.footnote}</p>
      </Container>
    </section>
  );
}
