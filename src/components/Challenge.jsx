import { Clock, TrendingDown, Users } from "lucide-react";
import Container from "./ui/Container.jsx";
import SectionHeading from "./ui/SectionHeading.jsx";
import useReveal from "../hooks/useReveal.js";
import { challenge } from "../data/content.js";

const icons = { Clock, Users, TrendingDown };

export default function Challenge() {
  const { ref, visible } = useReveal();

  return (
    <section className="bg-white py-20 sm:py-28" ref={ref}>
      <Container>
        <SectionHeading eyebrow={challenge.eyebrow} heading={challenge.heading} />
        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {challenge.items.map((item, i) => {
            const Icon = icons[item.icon];
            return (
              <div
                key={item.title}
                className={`reveal ${visible ? "is-visible" : ""} rounded-card border border-black/5 bg-surface-dim p-7`}
                style={{ transitionDelay: `${i * 90}ms` }}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.body}</p>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
