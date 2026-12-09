import { ChevronRight } from "lucide-react";
import Container from "./ui/Container.jsx";
import Button from "./ui/Button.jsx";
import { hero } from "../data/content.js";
import { Link } from "../router.jsx";

export default function Hero() {
  return (
    <section id="top" className="bg-white pb-14 pt-32 sm:pb-16 sm:pt-40">
      <Container className="flex flex-col items-center text-center">
        <p className="text-base font-semibold text-primary sm:text-lg">
          {hero.eyebrow} ·{" "}
          <span lang="ar" className="font-arabic">
            {hero.eyebrowArabic}
          </span>
        </p>

        <h1 className="mt-6 max-w-6xl text-[2.6rem] font-extrabold leading-[1] tracking-[-0.045em] text-ink sm:text-7xl lg:text-[6rem]">
          {hero.headline.split(/(MENA)/).map((part, i) =>
            part === "MENA" ? (
              <span key={i} className="text-primary">
                {part}
              </span>
            ) : (
              part
            ),
          )}
        </h1>

        <p className="mt-7 max-w-2xl text-lg leading-relaxed text-muted sm:text-[1.4rem] sm:leading-relaxed">
          {hero.subhead}
        </p>

        <div className="mt-9 flex flex-col items-center gap-5 sm:flex-row sm:gap-7">
          <Button as={Link} to="/demo" variant="primary" className="px-7 py-3.5 text-[17px]">
            {hero.primaryCta}
          </Button>
          <a
            href="#avatar"
            className="inline-flex items-center gap-0.5 text-[17px] font-semibold text-primary hover:text-primary-dark"
          >
            {hero.secondaryCta}
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </a>
        </div>

        <p className="mt-8 text-[15px] font-semibold text-muted">{hero.proof}</p>
      </Container>
    </section>
  );
}
