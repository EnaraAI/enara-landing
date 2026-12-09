import { Check, ChevronDown, ChevronRight } from "lucide-react";
import Container from "../ui/Container.jsx";
import Button from "../ui/Button.jsx";
import Visual from "./Visual.jsx";
import useReveal from "../../hooks/useReveal.js";
import { Link } from "../../router.jsx";
import Highlight from "../ui/Highlight.jsx";

// Renders one content page from its entry in src/data/pages.js:
// hero, then sections by kind, then a closing call to action.

function Ctas({ primary, secondary, center = false }) {
  return (
    <div className={`mt-9 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7 ${center ? "items-center justify-center" : "items-start"}`}>
      {primary && (
        <Button as={Link} to={primary.to} variant="primary" className="px-7 py-3.5 text-[17px]">
          {primary.label}
        </Button>
      )}
      {secondary && (
        <Link
          to={secondary.to}
          className="inline-flex items-center gap-0.5 text-[17px] font-semibold text-primary hover:text-primary-dark"
        >
          {secondary.label}
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

function Tag({ children }) {
  return (
    <span className="w-fit rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-primary-dark">
      {children}
    </span>
  );
}

function Eyebrow({ children }) {
  return <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary">{children}</p>;
}

function VisualStage({ v, className = "" }) {
  return (
    <div className={`min-w-0 rounded-panel bg-gradient-to-b from-primary-50 to-primary-100/70 p-4 sm:p-8 ${className}`}>
      <Visual v={v} />
    </div>
  );
}

export function PageHero({ hero }) {
  const split = Boolean(hero.visual);
  return (
    <section className="bg-white pb-14 pt-28 sm:pb-20 sm:pt-36">
      <Container className={split ? "grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16" : "flex flex-col items-center text-center"}>
        <div className={split ? "min-w-0" : "flex flex-col items-center"}>
          <p className="text-base font-semibold text-primary sm:text-lg">{hero.eyebrow}</p>
          <h1
            className={`mt-5 font-extrabold leading-[1.02] tracking-[-0.045em] text-ink ${
              split ? "text-[2.5rem] sm:text-6xl lg:text-[4.25rem]" : "max-w-5xl text-[2.6rem] sm:text-7xl"
            }`}
          >
            <Highlight>{hero.title}</Highlight>
          </h1>
          <p className={`mt-6 text-lg leading-relaxed text-muted sm:text-xl ${split ? "max-w-xl" : "max-w-2xl"}`}>
            {hero.body}
          </p>
          <Ctas primary={hero.primary} secondary={hero.secondary} center={!split} />
        </div>
        {split && <VisualStage v={hero.visual} />}
      </Container>
    </section>
  );
}

function Feature({ s, flip }) {
  const { ref, visible } = useReveal(0.1);
  return (
    <section id={s.id} ref={ref} className="scroll-mt-24 bg-white py-12 sm:py-16">
      <Container className={`reveal grid items-center gap-10 lg:grid-cols-2 lg:gap-16 ${visible ? "is-visible" : ""}`}>
        <div className={`flex min-w-0 flex-col gap-4 ${flip ? "lg:order-2" : ""}`}>
          {s.eyebrow && <Eyebrow>{s.eyebrow}</Eyebrow>}
          {s.tag && <Tag>{s.tag}</Tag>}
          <h2 className="text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl"><Highlight>{s.title}</Highlight></h2>
          <p className="max-w-xl text-lg leading-relaxed text-muted">{s.body}</p>
          {s.points && (
            <ul className="mt-2 flex flex-col gap-2.5">
              {s.points.map((p) => (
                <li key={p} className="flex gap-2.5 text-[16px] leading-snug text-ink">
                  <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" aria-hidden="true" />
                  {p}
                </li>
              ))}
            </ul>
          )}
          {s.link && (
            <Link
              to={s.link.to}
              className="mt-1 inline-flex w-fit items-center gap-0.5 text-[16px] font-semibold text-primary hover:text-primary-dark"
            >
              {s.link.label}
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
        {s.visual && <VisualStage v={s.visual} className={flip ? "lg:order-1" : ""} />}
      </Container>
    </section>
  );
}

function Grid({ s }) {
  const { ref, visible } = useReveal(0.1);
  const cols = s.items.length === 4 ? "lg:grid-cols-4" : s.items.length === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3";
  return (
    <section id={s.id} ref={ref} className="scroll-mt-24 bg-white py-14 sm:py-20">
      <Container className={`reveal ${visible ? "is-visible" : ""}`}>
        {s.eyebrow && <Eyebrow>{s.eyebrow}</Eyebrow>}
        <h2 className="mt-3 max-w-3xl text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl"><Highlight>{s.title}</Highlight></h2>
        {s.body && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{s.body}</p>}
        <div className={`mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 ${cols}`}>
          {s.items.map((item, i) => (
            <article key={item.title} className="flex flex-col gap-3 border-t border-line pt-6">
              {s.numbered && (
                <span className="font-mono text-sm font-semibold text-primary">{String(i + 1).padStart(2, "0")}</span>
              )}
              <h3 className="text-xl font-bold tracking-tight text-ink">{item.title}</h3>
              {item.body && <p className="text-[16px] leading-relaxed text-muted">{item.body}</p>}
              {item.points && (
                <ul className="mt-1 flex flex-col gap-2.5">
                  {item.points.map((p) => (
                    <li key={p} className="flex gap-2.5 text-[15px] leading-snug text-ink">
                      <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" aria-hidden="true" />
                      {p}
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

function Steps({ s }) {
  const { ref, visible } = useReveal(0.1);
  return (
    <section id={s.id} ref={ref} className="scroll-mt-24 bg-white py-14 sm:py-20">
      <Container className="max-w-[1360px]">
        <div className={`reveal rounded-panel bg-mist px-6 py-14 sm:rounded-stage sm:px-12 sm:py-16 ${visible ? "is-visible" : ""}`}>
          <h2 className="max-w-3xl text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl"><Highlight>{s.title}</Highlight></h2>
          {s.body && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{s.body}</p>}
          <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {s.steps.map((step, i) => (
              <li key={step.title} className="flex flex-col gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary font-mono text-sm font-semibold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-2 text-lg font-bold tracking-tight text-ink">{step.title}</h3>
                <p className="text-[15px] leading-relaxed text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}

function Statement({ s }) {
  const { ref, visible } = useReveal(0.2);
  return (
    <section id={s.id} ref={ref} className="scroll-mt-24 bg-white py-14 sm:py-20">
      <Container className={`reveal flex flex-col items-center text-center ${visible ? "is-visible" : ""}`}>
        {s.eyebrow && <Eyebrow>{s.eyebrow}</Eyebrow>}
        <h2 className="mt-4 max-w-4xl text-3xl font-extrabold leading-[1.08] tracking-[-0.035em] text-ink sm:text-5xl">
          <Highlight>{s.title}</Highlight>
        </h2>
        {s.body && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{s.body}</p>}
        {s.link && (
          <Link
            to={s.link.to}
            className="mt-6 inline-flex items-center gap-0.5 text-[17px] font-semibold text-primary hover:text-primary-dark"
          >
            {s.link.label}
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        )}
      </Container>
    </section>
  );
}

function Faq({ s }) {
  return (
    <section id={s.id} className="scroll-mt-24 bg-white py-14 sm:py-20">
      <Container>
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl"><Highlight>{s.title}</Highlight></h2>
          <div className="mt-8 divide-y divide-line border-y border-line">
          {s.items.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-semibold text-ink">
                {item.q}
                <ChevronDown className="h-5 w-5 flex-shrink-0 text-primary transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="mt-3 text-[16px] leading-relaxed text-muted">{item.a}</p>
            </details>
          ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

export function PageCta({ cta }) {
  return (
    <section className="bg-white pb-28 pt-12 sm:pb-36">
      <Container className="flex flex-col items-center text-center">
        <h2 className="max-w-3xl text-4xl font-extrabold leading-[1.02] tracking-[-0.04em] text-ink sm:text-6xl"><Highlight>{cta.title}</Highlight></h2>
        {cta.body && <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">{cta.body}</p>}
        <Ctas primary={cta.primary} secondary={cta.secondary} center />
      </Container>
    </section>
  );
}

export default function PageTemplate({ page }) {
  let featureCount = 0;
  return (
    <>
      <PageHero hero={page.hero} />
      {page.sections.map((s, i) => {
        const key = s.id || `${s.kind}-${i}`;
        switch (s.kind) {
          case "feature": {
            const flip = featureCount % 2 === 1;
            featureCount += 1;
            return <Feature key={key} s={s} flip={flip} />;
          }
          case "grid":
            return <Grid key={key} s={s} />;
          case "steps":
            return <Steps key={key} s={s} />;
          case "statement":
            return <Statement key={key} s={s} />;
          case "faq":
            return <Faq key={key} s={s} />;
          default:
            return null;
        }
      })}
      <PageCta cta={page.cta} />
    </>
  );
}
