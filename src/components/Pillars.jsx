import { ChevronRight } from "lucide-react";
import Container from "./ui/Container.jsx";
import { Link } from "../router.jsx";
import useReveal from "../hooks/useReveal.js";
import { useContent } from "../data/index.js";

export default function Pillars() {
  const { pillars, ui } = useContent();
  const { ref, visible } = useReveal();

  return (
    <section aria-label={ui.pillarsAria} className="bg-white pb-24 sm:pb-32" ref={ref}>
      <Container className={`reveal grid gap-12 sm:grid-cols-3 sm:gap-10 ${visible ? "is-visible" : ""}`}>
        {pillars.map((p) => (
          <div key={p.word} className="flex flex-col gap-3">
            <h2 className={`text-5xl font-extrabold tracking-[-0.04em] lg:text-6xl ${p.tone}`}>{p.word}</h2>
            <p className="max-w-sm text-lg leading-relaxed text-muted">{p.body}</p>
            <Link
              to={p.to}
              className="inline-flex w-fit items-center gap-0.5 text-[15px] font-semibold text-primary hover:text-primary-dark"
            >
              {ui.learnMore}
              <span className="sr-only">{ui.pillarMore(p.word)}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ))}
      </Container>
    </section>
  );
}
