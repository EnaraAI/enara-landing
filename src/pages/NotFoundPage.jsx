import Container from "../components/ui/Container.jsx";
import Button from "../components/ui/Button.jsx";
import { Link } from "../router.jsx";
import { useContent } from "../data/index.js";

export default function NotFoundPage() {
  const t = useContent().ui.notFound;
  return (
    <section className="bg-white pb-32 pt-40">
      <Container className="flex flex-col items-center text-center">
        <p className="font-mono text-sm font-semibold uppercase tracking-[0.14em] text-primary">404</p>
        <h1 className="mt-5 text-5xl font-extrabold tracking-[-0.04em] text-ink sm:text-6xl">{t.title}</h1>
        <p className="mt-5 max-w-md text-lg text-muted">{t.body}</p>
        <Button as={Link} to="/" variant="primary" className="mt-9">
          {t.back}
        </Button>
      </Container>
    </section>
  );
}
