import { useEffect, useRef, useState } from "react";
import { ChevronRight, Menu, X } from "lucide-react";
import Container from "./ui/Container.jsx";
import Button from "./ui/Button.jsx";
import { nav } from "../data/content.js";
import { PLATFORM_DEMO_URL, PLATFORM_LOGIN_URL } from "../config/platform.js";
import logoBadge from "../assets/enara-logo-badge-light.png";

export default function Nav() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);
  const toggleRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const panel = panelRef.current;
    const focusable = panel?.querySelectorAll(
      'a[href], button:not([disabled])'
    );
    const first = focusable?.[0];
    const last = focusable?.[focusable.length - 1];
    first?.focus();

    function onKeyDown(e) {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (e.key === "Tab" && focusable && focusable.length > 0) {
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-white md:bg-white/80 md:backdrop-blur-xl">
      <Container className="flex h-16 items-center justify-between gap-6">
        <a href="#top" className="flex items-center gap-2.5">
          <img
            src={logoBadge}
            alt=""
            className="h-8 w-8 rounded-lg object-cover"
            width={32}
            height={32}
          />
          <span className="text-lg font-bold tracking-[0.06em] text-ink">ENARA</span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {nav.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-muted transition-colors hover:text-ink"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-6 md:flex">
          <a href={PLATFORM_LOGIN_URL} className="text-sm text-muted transition-colors hover:text-ink">
            {nav.loginCta}
          </a>
          <a
            href="#contact"
            className="inline-flex items-center gap-0.5 whitespace-nowrap text-sm font-semibold text-primary hover:text-primary-dark"
          >
            {nav.demoCta}
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <button
          ref={toggleRef}
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded text-primary md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </Container>

      {open && (
        <div
          id="mobile-menu"
          ref={panelRef}
          className="fixed inset-0 top-16 z-40 bg-white md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <Container className="flex h-full flex-col gap-2 py-8">
            {nav.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-4 text-2xl font-semibold tracking-tight text-ink hover:bg-primary-50"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-6 flex flex-col gap-3">
              <Button href="#contact" variant="primary" onClick={() => setOpen(false)}>
                {nav.demoCta}
              </Button>
              <Button href={PLATFORM_DEMO_URL} variant="secondary" onClick={() => setOpen(false)}>
                {nav.tryDemoCta}
              </Button>
              <Button href={PLATFORM_LOGIN_URL} variant="ghost" onClick={() => setOpen(false)}>
                {nav.loginCta}
              </Button>
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
