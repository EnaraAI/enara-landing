import { BookOpen, Lock, Rocket, ShieldCheck } from "lucide-react";
import Container from "./ui/Container.jsx";
import SectionHeading from "./ui/SectionHeading.jsx";
import useReveal from "../hooks/useReveal.js";
import { institutionTrust } from "../data/content.js";

const icons = { BookOpen, ShieldCheck, Rocket, Lock };

export default function InstitutionTrust() {
  const { ref, visible } = useReveal();

  return (
    <section id="institutions" className="bg-skyfield/40 py-20 sm:py-28" ref={ref}>
      <Container>
        <SectionHeading eyebrow={institutionTrust.eyebrow} heading={institutionTrust.heading} />
        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {institutionTrust.items.map((item, i) => {
            const Icon = icons[item.icon];
            return (
              <div
                key={item.title}
                className={`reveal ${visible ? "is-visible" : ""} flex gap-4 rounded-card border border-primary/10 bg-white p-6`}
                style={{ transitionDelay: `${i * 80}ms` }}
              >
                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded bg-primary text-white">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-ink">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.body}</p>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
