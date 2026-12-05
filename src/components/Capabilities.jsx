import { ClipboardCheck, LineChart, MessageSquare } from "lucide-react";
import Container from "./ui/Container.jsx";
import SectionHeading from "./ui/SectionHeading.jsx";
import useReveal from "../hooks/useReveal.js";
import { capabilities } from "../data/content.js";

const icons = { MessageSquare, ClipboardCheck, LineChart };

export default function Capabilities() {
  const { ref, visible } = useReveal();

  return (
    <section id="capabilities" className="bg-surface-dim py-20 sm:py-28" ref={ref}>
      <Container>
        <SectionHeading eyebrow={capabilities.eyebrow} heading={capabilities.heading} body={capabilities.body} />
        <div className="mt-12 grid gap-px overflow-hidden rounded-card border border-black/5 bg-black/5 sm:grid-cols-3">
          {capabilities.items.map((item, i) => {
            const Icon = icons[item.icon];
            return (
              <div
                key={item.title}
                className={`reveal ${visible ? "is-visible" : ""} flex flex-col bg-white p-8`}
                style={{ transitionDelay: `${i * 90}ms` }}
              >
                <Icon className="h-6 w-6 text-accent" aria-hidden="true" />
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
