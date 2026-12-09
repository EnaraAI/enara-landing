import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronRight, Globe, Menu, X } from "lucide-react";
import Container from "./ui/Container.jsx";
import Button from "./ui/Button.jsx";
import { useContent } from "../data/index.js";
import { PLATFORM_DEMO_URL, PLATFORM_LOGIN_URL } from "../config/platform.js";
import { Link } from "../router.jsx";
import { stripLang, useRouter } from "../routerContext.js";
import logoBadge from "../assets/enara-logo-badge-light.png";

function Dropdown({ group, index, open, onToggle, onClose, path }) {
  const ref = useRef(null);
  const active = group.items.some((item) => item.to === path);

  useEffect(() => {
    if (!open) return undefined;
    function onPointer(e) {
      if (!ref.current?.contains(e.target)) onClose();
    }
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const id = `menu-${index}`;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        className={`inline-flex items-center gap-1 text-sm transition-colors hover:text-ink ${active || open ? "text-ink" : "text-muted"}`}
      >
        {group.label}
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open && (
        <div
          id={id}
          className="absolute left-1/2 top-full mt-4 w-80 -translate-x-1/2 rounded-3xl border border-line bg-white p-2.5 shadow-float"
        >
          <ul>
            {group.items.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={onClose}
                  aria-current={item.to === path ? "page" : undefined}
                  className="block rounded-2xl px-4 py-3 hover:bg-primary-50"
                >
                  <span className="block text-[15px] font-semibold text-ink">{item.label}</span>
                  <span className="mt-0.5 block text-sm text-muted">{item.line}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// Switches to the same page in the other language.
function LanguageSwitch({ path, ui, className = "" }) {
  return (
    <Link
      to={path}
      lang={ui.switchLang}
      hrefLang={ui.switchLang}
      aria-label={ui.switchAria}
      className={`inline-flex items-center gap-1.5 text-sm font-semibold text-ink transition-colors hover:text-primary ${className}`}
    >
      <Globe className="h-4 w-4" aria-hidden="true" />
      <span lang={ui.switchLang} className={ui.switchLang === "ar" ? "font-arabic" : "font-sans"}>
        {ui.switchLabel}
      </span>
    </Link>
  );
}

export default function Nav() {
  const { nav, ui } = useContent();
  const { path: fullPath } = useRouter();
  const path = stripLang(fullPath);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(null);
  const panelRef = useRef(null);
  const toggleRef = useRef(null);

  // Close any open menu when the page or language changes.
  useEffect(() => {
    setOpen(false);
    setMenu(null);
  }, [fullPath]);

  useEffect(() => {
    if (!open) return undefined;

    const panel = panelRef.current;
    const focusable = panel?.querySelectorAll('a[href], button:not([disabled])');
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

  const closeMenu = () => setMenu(null);

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-white md:bg-white/80 md:backdrop-blur-xl">
      <Container className="flex h-16 items-center justify-between gap-6">
        <Link to="/" className="flex items-center gap-2.5" aria-label={ui.homeAria}>
          <img src={logoBadge} alt="" className="h-8 w-8 rounded-lg object-cover" width={32} height={32} />
          <span className="text-lg font-bold tracking-[0.06em] text-ink">ENARA</span>
        </Link>

        <nav aria-label={ui.primaryNav} className="hidden items-center gap-7 md:flex">
          {nav.groups.map((group, i) => (
            <Dropdown
              key={group.label}
              index={i}
              group={group}
              path={path}
              open={menu === group.label}
              onToggle={() => setMenu((m) => (m === group.label ? null : group.label))}
              onClose={closeMenu}
            />
          ))}
          {nav.links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              aria-current={link.to === path ? "page" : undefined}
              className={`text-sm transition-colors hover:text-ink ${link.to === path ? "text-ink" : "text-muted"}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-6 md:flex">
          <LanguageSwitch path={path} ui={ui} />
          <a href={PLATFORM_LOGIN_URL} className="text-sm text-muted transition-colors hover:text-ink">
            {nav.loginCta}
          </a>
          <Link
            to={nav.demoTo}
            className="inline-flex items-center gap-0.5 whitespace-nowrap text-sm font-semibold text-primary hover:text-primary-dark"
          >
            {nav.demoCta}
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="flex items-center gap-1 md:hidden">
        <LanguageSwitch path={path} ui={ui} className="min-h-[44px] px-2" />
        <button
          ref={toggleRef}
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded text-primary"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? ui.closeMenu : ui.openMenu}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
        </div>
      </Container>

      {open && (
        <div
          id="mobile-menu"
          ref={panelRef}
          className="fixed inset-0 top-16 z-40 overflow-y-auto bg-white md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={ui.mobileNav}
        >
          <Container className="flex flex-col gap-8 py-8">
            {nav.groups.map((group) => (
              <div key={group.label}>
                <p className="px-3 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-muted">{group.label}</p>
                <ul className="mt-2">
                  {group.items.map((item) => (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        onClick={() => setOpen(false)}
                        className="block rounded-xl px-3 py-2.5 text-xl font-semibold tracking-tight text-ink hover:bg-primary-50"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <ul>
              {nav.links.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    onClick={() => setOpen(false)}
                    className="block rounded-xl px-3 py-2.5 text-xl font-semibold tracking-tight text-ink hover:bg-primary-50"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-3 pb-8">
              <Button as={Link} to={nav.demoTo} variant="primary" onClick={() => setOpen(false)}>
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
