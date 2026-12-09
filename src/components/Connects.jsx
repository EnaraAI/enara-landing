import Container from "./ui/Container.jsx";
import useReveal from "../hooks/useReveal.js";
import { useContent } from "../data/index.js";
import Highlight from "./ui/Highlight.jsx";

export default function Connects() {
  const { connects } = useContent();
  const { ref, visible } = useReveal();

  return (
    <section id="connect" className="bg-white py-24 sm:py-32" ref={ref}>
      <Container className={`reveal ${visible ? "is-visible" : ""}`}>
        <h2 className="max-w-3xl text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] text-ink sm:text-6xl">
          <Highlight>{connects.heading}</Highlight>
        </h2>
        <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {connects.steps.map((step, i) => (
            <li key={step.title} className="flex flex-col gap-3 border-t border-line pt-6">
              <span className="font-mono text-sm font-semibold text-primary">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="text-xl font-bold tracking-tight text-ink">{step.title}</h3>
              <p className="text-[17px] leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
