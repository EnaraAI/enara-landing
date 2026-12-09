import { ChevronRight } from "lucide-react";
import Container from "./ui/Container.jsx";
import Button from "./ui/Button.jsx";
import { useContent } from "../data/index.js";
import { PLATFORM_DEMO_URL } from "../config/platform.js";
import { Link } from "../router.jsx";
import Highlight from "./ui/Highlight.jsx";

export default function FinalCta() {
  const { finalCta } = useContent();
  return (
    <section id="contact" className="bg-white pb-28 pt-8 sm:pb-36">
      <Container className="flex flex-col items-center text-center">
        <h2 className="max-w-3xl text-4xl font-extrabold leading-[1.02] tracking-[-0.04em] text-ink sm:text-7xl">
          <Highlight>{finalCta.heading}</Highlight>
        </h2>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">{finalCta.body}</p>
        <div className="mt-9 flex flex-col items-center gap-5 sm:flex-row sm:gap-7">
          <Button as={Link} to="/demo" variant="primary" className="px-7 py-3.5 text-[17px]">
            {finalCta.primaryCta}
          </Button>
          <a
            href={PLATFORM_DEMO_URL}
            className="inline-flex items-center gap-0.5 text-[17px] font-semibold text-primary hover:text-primary-dark"
          >
            {finalCta.secondaryCta}
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </a>
        </div>
      </Container>
    </section>
  );
}
