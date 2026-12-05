import { ArrowRight, PhoneCall, Sparkles } from "lucide-react";
import Container from "./ui/Container.jsx";
import Button from "./ui/Button.jsx";
import Aperture from "./ui/Aperture.jsx";
import { hero, audiences } from "../data/content.js";
import { PLATFORM_DEMO_URL } from "../config/platform.js";
import avatarPhoto from "../assets/enara-avatar-tutor.jpg";

export default function Hero() {
  const { demoExchange } = hero;

  return (
    <section id="top" className="relative overflow-hidden bg-surface-dim pb-20 pt-32 sm:pb-28 sm:pt-40">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        aria-hidden="true"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(0,0,0,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.04) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
      <Aperture className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] text-primary" opacity={0.05} />

      <Container className="relative grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="min-w-0 lg:col-span-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white px-4 py-1.5 text-xs font-mono font-semibold uppercase tracking-[0.14em] text-primary">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {hero.eyebrow}
          </span>

          <h1 className="mt-6 max-w-xl text-4xl font-extrabold leading-[1.12] tracking-tight text-ink sm:text-5xl lg:text-[3.4rem]">
            {hero.headline}
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">{hero.subhead}</p>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <Button href={PLATFORM_DEMO_URL} variant="primary">
              {hero.tryDemoCta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button href="#contact" variant="secondary">
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              {hero.secondaryCta}
            </Button>
          </div>
          <p className="mt-3 text-xs font-semibold text-slate-400">
            Prefer a guided walkthrough instead?{" "}
            <a href="#contact" className="text-primary underline underline-offset-2">
              {hero.primaryCta}
            </a>
          </p>

          <div className="mt-10 flex flex-wrap gap-2">
            {audiences.map((a) => (
              <span
                key={a}
                className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-500"
              >
                {a}
              </span>
            ))}
          </div>
        </div>

        <div className="min-w-0 lg:col-span-6">
          <div className="relative mx-auto max-w-md">
            <div className="absolute -inset-6 -z-10 rounded-card bg-gradient-to-tr from-primary/10 via-skyfield/40 to-signal/10 blur-2xl" aria-hidden="true" />
            <div className="overflow-hidden rounded-card border border-black/10 bg-white shadow-elevated">
              <div className="flex items-center justify-between border-b border-black/5 bg-surface-dim px-5 py-4">
                <div className="flex items-center gap-3">
                  <img
                    src={avatarPhoto}
                    alt="Enara AI tutor avatar"
                    className="h-9 w-9 rounded-full object-cover"
                    width={36}
                    height={36}
                  />
                  <div>
                    <p className="text-sm font-bold text-ink">Enara Tutor</p>
                    <span className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                      Ready
                    </span>
                  </div>
                </div>
                <span className="rounded bg-primary/10 px-2 py-1 font-mono text-[10px] font-semibold text-primary">
                  E
                </span>
              </div>

              <div className="space-y-4 px-5 py-5">
                <div className="ml-auto max-w-[85%] rounded-card rounded-tr-none bg-primary px-4 py-3 text-sm leading-relaxed text-white">
                  {demoExchange.question}
                </div>

                <div className="max-w-[92%] rounded-card rounded-tl-none border border-black/5 bg-surface-dim px-4 py-3 text-sm leading-relaxed text-slate-700">
                  <p>{demoExchange.answerIntro}</p>
                  <pre className="mt-3 overflow-x-auto rounded bg-ink px-3 py-2.5 font-mono text-[12px] leading-relaxed text-skyfield">
{demoExchange.code}
                  </pre>
                </div>

                <div className="flex items-center gap-2 rounded-card border border-signal/30 bg-signal/10 px-4 py-3">
                  <Sparkles className="h-4 w-4 flex-shrink-0 text-amber-600" aria-hidden="true" />
                  <div className="text-xs">
                    <p className="font-mono font-semibold uppercase tracking-wide text-amber-800">
                      {demoExchange.insightLabel}
                    </p>
                    <p className="font-bold text-ink">{demoExchange.insightValue}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
