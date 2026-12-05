import { Brain, Gauge, Zap } from "lucide-react";
import Container from "./ui/Container.jsx";
import SectionHeading from "./ui/SectionHeading.jsx";
import useReveal from "../hooks/useReveal.js";
import { delivers } from "../data/content.js";

const icons = { Zap, Brain, Gauge };

export default function Delivers() {
  const { ref, visible } = useReveal();

  return (
    <section className="bg-primary py-20 sm:py-28" ref={ref}>
      <Container>
        <SectionHeading eyebrow={delivers.eyebrow} heading={delivers.heading} onDark />
        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {delivers.items.map((item, i) => {
            const Icon = icons[item.icon];
            return (
              <div
                key={item.title}
                className={`reveal ${visible ? "is-visible" : ""} rounded-card border border-white/15 bg-white/5 p-7 backdrop-blur-sm`}
                style={{ transitionDelay: `${i * 90}ms` }}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded bg-signal text-ink">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/75">{item.body}</p>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
