import { Check, ChevronRight } from "lucide-react";
import Container from "./ui/Container.jsx";
import useReveal from "../hooks/useReveal.js";
import { useContent } from "../data/index.js";
import { Link } from "../router.jsx";

export default function Audiences() {
  const { audiences, ui } = useContent();
  const { ref, visible } = useReveal(0.1);

  return (
    <section aria-label={ui.audiencesAria} className="bg-white pb-24 sm:pb-32" ref={ref}>
      <Container className={`reveal grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4 ${visible ? "is-visible" : ""}`}>
        {audiences.map((a) => (
          <article key={a.id} id={a.id} className="flex scroll-mt-24 flex-col gap-3 border-t border-line pt-6">
            <h2 className="text-2xl font-bold tracking-tight text-ink">{a.title}</h2>
            <p className="text-[17px] leading-relaxed text-muted">{a.line}</p>
            <ul className="mt-2 flex flex-col gap-2.5">
              {a.points.map((point) => (
                <li key={point} className="flex gap-2.5 text-[15px] leading-snug text-ink">
                  <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
            <Link
              to={a.to}
              className="mt-2 inline-flex w-fit items-center gap-0.5 text-[15px] font-semibold text-primary hover:text-primary-dark"
            >
              {ui.learnMore}
              <span className="sr-only">{ui.audienceMore(a.title)}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>
        ))}
      </Container>
    </section>
  );
}
