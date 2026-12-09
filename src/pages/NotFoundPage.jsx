import Container from "../components/ui/Container.jsx";
import Button from "../components/ui/Button.jsx";
import { Link } from "../router.jsx";

export default function NotFoundPage() {
  return (
    <section className="bg-white pb-32 pt-40">
      <Container className="flex flex-col items-center text-center">
        <p className="font-mono text-sm font-semibold uppercase tracking-[0.14em] text-primary">404</p>
        <h1 className="mt-5 text-5xl font-extrabold tracking-[-0.04em] text-ink sm:text-6xl">This page isn&rsquo;t here.</h1>
        <p className="mt-5 max-w-md text-lg text-muted">The link may be old, or the address may have a typo.</p>
        <Button as={Link} to="/" variant="primary" className="mt-9">
          Back to the home page
        </Button>
      </Container>
    </section>
  );
}
