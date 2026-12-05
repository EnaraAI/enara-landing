import Container from "./ui/Container.jsx";
import SectionHeading from "./ui/SectionHeading.jsx";
import useReveal from "../hooks/useReveal.js";
import { howItWorks } from "../data/content.js";

export default function HowItWorks() {
  const { ref, visible } = useReveal();

  return (
    <section id="how-it-works" className="bg-white py-20 sm:py-28" ref={ref}>
      <Container>
        <SectionHeading eyebrow={howItWorks.eyebrow} heading={howItWorks.heading} />
        <ol className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {howItWorks.steps.map((step, i) => (
            <li
              key={step.title}
              className={`reveal ${visible ? "is-visible" : ""} relative flex flex-col gap-3 border-t-2 border-primary pt-5`}
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              <span className="font-mono text-sm font-bold text-primary">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="text-base font-bold text-ink">{step.title}</h3>
              <p className="text-sm leading-relaxed text-slate-600">{step.body}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
