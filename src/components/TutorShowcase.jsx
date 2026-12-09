import { Play } from "lucide-react";
import Container from "./ui/Container.jsx";
import { tutorShowcase } from "../data/content.js";
import avatarPhoto from "../assets/enara-avatar-tutor.jpg";

// Fraction bars the tutor "draws" while explaining 3/4 vs 2/3.
function FractionBars() {
  return (
    <svg viewBox="0 0 264 110" role="img" aria-label="Two bars: three quarters filled is longer than two thirds filled" className="h-auto w-full">
      <rect x="2" y="8" width="195" height="36" rx="3" className="fill-primary" />
      <rect x="2" y="8" width="260" height="36" rx="3" fill="none" stroke="#111C2C" strokeWidth="2" />
      <path d="M67 8v36M132 8v36M197 8v36" stroke="#111C2C" strokeWidth="2" />
      <rect x="2" y="66" width="173" height="36" rx="3" className="fill-primary-soft" />
      <rect x="2" y="66" width="260" height="36" rx="3" fill="none" stroke="#111C2C" strokeWidth="2" />
      <path d="M88.7 66v36M175.3 66v36" stroke="#111C2C" strokeWidth="2" />
    </svg>
  );
}

export default function TutorShowcase() {
  return (
    <section aria-label="The Enara tutor in action" className="bg-white pb-24 sm:pb-32">
      <Container className="max-w-[1360px]">
        <div className="relative overflow-hidden rounded-panel bg-gradient-to-b from-primary-50 to-primary-100/70 px-5 py-10 sm:rounded-stage sm:px-10 sm:py-16">
          <div className="grid items-center gap-6 lg:grid-cols-[1fr_minmax(0,440px)_1fr] lg:gap-10">
            <div className="order-2 lg:order-1 lg:justify-self-end">
              <div className="max-w-xs rounded-3xl rounded-br-md bg-white px-5 py-4 shadow-float">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Student</p>
                <p lang="ar" dir="rtl" className="mt-2 font-arabic text-xl leading-snug text-ink">
                  {tutorShowcase.question}
                </p>
                <p className="mt-1.5 text-sm text-muted">{tutorShowcase.questionTranslation}</p>
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <div className="relative mx-auto aspect-[4/5] w-full max-w-[440px] overflow-hidden rounded-[28px] bg-slate-200 shadow-float">
                <img
                  src={avatarPhoto}
                  alt={tutorShowcase.imageAlt}
                  className="h-full w-full object-cover object-[50%_18%]"
                  width={640}
                  height={800}
                />
                <span className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-ink">
                  <span className="h-2 w-2 animate-pulseDot rounded-full bg-primary" aria-hidden="true" />
                  Live call
                </span>
                <a
                  href="#avatar"
                  aria-label={tutorShowcase.playLabel}
                  className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-float transition-transform hover:scale-105"
                >
                  <Play className="ml-1 h-8 w-8 fill-current" aria-hidden="true" />
                </a>
                <p className="absolute inset-x-6 bottom-5 rounded-xl bg-ink/75 px-4 py-2.5 text-center text-[15px] text-white backdrop-blur-sm">
                  {tutorShowcase.answer}
                </p>
              </div>
            </div>

            <div className="order-3 lg:justify-self-start">
              <div className="w-full max-w-xs rounded-3xl bg-white p-5 shadow-float">
                <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
                  {tutorShowcase.drawnLabel}
                </p>
                <FractionBars />
                <div className="mt-2 flex justify-between text-sm font-semibold text-ink">
                  <span>¾</span>
                  <span className="text-muted">⅔</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
