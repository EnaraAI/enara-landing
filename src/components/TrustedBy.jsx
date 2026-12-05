import Container from "./ui/Container.jsx";
import { trustedBy } from "../data/content.js";

export default function TrustedBy() {
  return (
    <section className="border-y border-black/5 bg-white py-10">
      <Container>
        <p className="text-center text-xs font-mono font-semibold uppercase tracking-[0.14em] text-slate-400">
          Trusted by leading universities, schools, and learning centers
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-12 gap-y-4">
          {trustedBy.map((name) => (
            <span key={name} className="text-lg font-black italic tracking-tight text-slate-300">
              {name}
            </span>
          ))}
        </div>
      </Container>
    </section>
  );
}
