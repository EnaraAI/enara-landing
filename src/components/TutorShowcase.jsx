import { useEffect, useRef, useState } from "react";
import { Play, X } from "lucide-react";
import Container from "./ui/Container.jsx";
import { useContent } from "../data/index.js";
import avatarPhoto from "../assets/enara-tutor-intro.jpg";
import logoBadge from "../assets/enara-logo-badge-light.png";
import FractionBars from "./visuals/FractionBars.jsx";

const INTRO_VIDEO = "/media/enara-intro-v3.mp4";
const INTRO_POSTER = "/media/enara-intro-poster.jpg";

function IntroVideoDialog({ onClose, label, closeLabel }) {
  const closeRef = useRef(null);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/85 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div className="relative w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="absolute -top-12 end-0 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink shadow-float transition-transform hover:scale-105"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
        <video
          src={INTRO_VIDEO}
          poster={INTRO_POSTER}
          controls
          autoPlay
          playsInline
          preload="auto"
          className="aspect-video w-full rounded-2xl bg-black shadow-float"
        />
      </div>
    </div>
  );
}

export default function TutorShowcase() {
  const { tutorShowcase, ui, lang } = useContent();
  const [videoOpen, setVideoOpen] = useState(false);
  return (
    <section aria-label={ui.showcaseAria} className="bg-white pb-24 sm:pb-32">
      <Container className="max-w-[1360px]">
        <div className="relative overflow-hidden rounded-panel bg-gradient-to-b from-primary-50 to-primary-100/70 px-5 py-10 sm:rounded-stage sm:px-10 sm:py-16">
          <div className="grid items-center gap-6 lg:grid-cols-[1fr_minmax(0,440px)_1fr] lg:gap-10">
            <div className="order-2 lg:order-1 lg:justify-self-end">
              <div className="max-w-xs rounded-3xl rounded-ee-md bg-white px-5 py-4 shadow-float">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{ui.student}</p>
                <p lang="ar" dir="rtl" className="mt-2 font-arabic text-xl leading-snug text-ink">
                  {tutorShowcase.question}
                </p>
                {/* On the Arabic site the question needs no English gloss. */}
                {lang !== "ar" && (
                  <p className="mt-1.5 text-sm text-muted">{tutorShowcase.questionTranslation}</p>
                )}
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
                <span className="absolute start-4 top-4 flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-ink">
                  <span className="h-2 w-2 animate-pulseDot rounded-full bg-primary" aria-hidden="true" />
                  {ui.liveCall}
                </span>
                <span className="absolute end-4 top-4 flex items-center gap-1.5 rounded-full bg-white/90 py-1 pe-3 ps-1 text-xs font-bold tracking-[0.06em] text-ink">
                  <img src={logoBadge} alt="" className="h-6 w-6 rounded-full object-cover" width={24} height={24} />
                  ENARA
                </span>
                <button
                  type="button"
                  onClick={() => setVideoOpen(true)}
                  aria-label={tutorShowcase.playLabel}
                  className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-float transition-transform hover:scale-105"
                >
                  <Play className="ml-1 h-8 w-8 fill-current" aria-hidden="true" />
                </button>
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
      {videoOpen && (
        <IntroVideoDialog
          onClose={() => setVideoOpen(false)}
          label={tutorShowcase.videoLabel}
          closeLabel={tutorShowcase.closeVideoLabel}
        />
      )}
    </section>
  );
}
