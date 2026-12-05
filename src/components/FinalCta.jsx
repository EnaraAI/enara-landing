import { ArrowRight, PhoneCall } from "lucide-react";
import Container from "./ui/Container.jsx";
import Button from "./ui/Button.jsx";
import Aperture from "./ui/Aperture.jsx";
import { finalCta } from "../data/content.js";

export default function FinalCta() {
  return (
    <section id="contact" className="relative overflow-hidden bg-primary py-20 sm:py-28">
      <Aperture className="pointer-events-none absolute -bottom-20 -right-20 h-96 w-96 text-white" opacity={0.08} />
      <Container className="relative flex flex-col items-center text-center">
        <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {finalCta.heading}
        </h2>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
          {finalCta.body}
        </p>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
          <Button href="mailto:partnerships@enara.app" variant="onDark">
            {finalCta.primaryCta}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button href="mailto:partnerships@enara.app" variant="onDarkGhost">
            <PhoneCall className="h-4 w-4" aria-hidden="true" />
            {finalCta.secondaryCta}
          </Button>
        </div>
      </Container>
    </section>
  );
}
