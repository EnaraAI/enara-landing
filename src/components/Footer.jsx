import { Facebook, Linkedin } from "lucide-react";
import Container from "./ui/Container.jsx";
import { useContent } from "../data/index.js";
import logoMark from "../assets/enara-logo-mark-white.png";
import { Link } from "../router.jsx";

export default function Footer() {
  const { footer, ui } = useContent();
  return (
    <footer className="bg-ink py-16 text-white/70">
      <Container>
        <h2 className="sr-only">{ui.contactHeading}</h2>
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {footer.contacts.map((item) => (
            <div key={item.label} className="min-w-0">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-white/40">
                {item.label}
              </h3>
              <Link
                to={item.href}
                className="mt-3 inline-block break-words text-sm font-semibold text-white hover:text-primary-100"
              >
                {item.detail}
              </Link>
            </div>
          ))}
        </div>

        <nav aria-label={ui.siteNav} className="mt-14 border-t border-white/10 pt-8">
          <ul className="flex flex-wrap gap-x-7 gap-y-3">
            {footer.pageLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-sm text-white/70 hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-8 flex flex-col items-center justify-between gap-6 border-t border-white/10 pt-8 sm:flex-row">
          <div className="flex items-center gap-3">
            {/* The lockup sits in the middle of a 1200px square with wide padding: crop to it. */}
            <span role="img" aria-label="Enara · إنارة" className="relative block h-7 w-[75px] overflow-hidden">
              <img
                src={logoMark}
                alt=""
                className="absolute left-[-32px] top-[-104px] h-[233px] w-[233px] max-w-none"
                width={233}
                height={233}
                loading="lazy"
              />
            </span>
            <span className="text-sm text-white/50">
              © {new Date().getFullYear()} {ui.rights}
            </span>
          </div>

          <div className="flex items-center gap-6">
            {footer.legalLinks.map((link) => (
              <Link key={link.to} to={link.to} className="text-sm text-white/50 hover:text-white">
                {link.label}
              </Link>
            ))}
            <div className="flex items-center gap-3">
              {footer.social.map((s) => {
                const Icon = s.label === "Facebook" ? Facebook : Linkedin;
                return (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={ui.socialAria(s.label)}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/60 hover:border-white hover:text-white"
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </Container>
    </footer>
  );
}
