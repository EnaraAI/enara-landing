import { useEffect, useState } from "react";
import Nav from "./components/Nav.jsx";
import Footer from "./components/Footer.jsx";
import PageTemplate from "./components/page/PageTemplate.jsx";
import HomePage from "./pages/HomePage.jsx";
import DemoPage from "./pages/DemoPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import LegalPage from "./pages/LegalPage.jsx";
import IntegrationPage from "./pages/IntegrationPage.jsx";
import { contentFor } from "./data/index.js";
import { RouterProvider } from "./router.jsx";
import { langOf, stripLang, useLang, useRouter } from "./routerContext.js";

// Every page exists in English at its path and in Arabic under /ar.
function resolve(fullPath) {
  const lang = langOf(fullPath);
  const path = stripLang(fullPath);
  const { pages, legalPages, integration, ui } = contentFor(lang);
  const suffix = ui.titleSuffix;

  if (path === "/") return { render: () => <HomePage />, title: ui.homeTitle, description: ui.homeDescription };
  if (path === "/demo") return { render: () => <DemoPage />, title: ui.demoTitle + suffix, description: ui.demoDescription };
  if (path === "/integration") {
    return { render: () => <IntegrationPage />, title: integration.metaTitle + suffix, description: integration.description };
  }
  const page = pages[path];
  if (page) {
    return { render: () => <PageTemplate page={page} />, title: page.metaTitle + suffix, description: page.description };
  }
  const legal = legalPages[path];
  if (legal) {
    return { render: () => <LegalPage page={legal} />, title: legal.metaTitle + suffix, description: legal.description };
  }
  return { render: () => <NotFoundPage />, title: ui.notFoundTitle + suffix, description: ui.homeDescription };
}

function Routes() {
  const { path } = useRouter();
  const { render, title, description } = resolve(path);

  const lang = langOf(path);

  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [title, description]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  return (
    <main id="main" key={path}>
      {render()}
    </main>
  );
}

// The platform app (enara-platform) is reverse-proxied under /app (see
// vercel.json rewrites) and already knows how to read a `?course=` param,
// gate it behind login, and route students/teachers/admins to the right
// view. This SPA owns "/", so a bare `enara.app/?course=...` link would
// otherwise render the marketing page instead of forwarding into /app.
function getCourseRedirectTarget() {
  const params = new URLSearchParams(window.location.search);
  if (!params.get("course")) return null;
  // No trailing slash: vercel.json's "/app/:path*" rewrite does not match
  // the bare "/app/" (trailing slash, empty rest-of-path) case and 404s at
  // the edge, while "/app" without the slash matches the exact "/app" rule.
  return `/app${window.location.search}`;
}

function CourseRedirectLoader() {
  const { ui } = contentFor(langOf(window.location.pathname));
  return (
    <div className="flex min-h-screen items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
        <p className="text-sm font-medium text-slate-500">{ui.openingCourse}</p>
      </div>
    </div>
  );
}

function SkipLink() {
  const { ui } = contentFor(useLang());
  return (
    <a href="#main" className="skip-link">
      {ui.skip}
    </a>
  );
}

export default function App() {
  const [redirectTarget] = useState(getCourseRedirectTarget);

  useEffect(() => {
    if (redirectTarget) {
      window.location.replace(redirectTarget);
    }
  }, [redirectTarget]);

  if (redirectTarget) {
    return <CourseRedirectLoader />;
  }

  return (
    <RouterProvider>
      <SkipLink />
      <Nav />
      <Routes />
      <Footer />
    </RouterProvider>
  );
}
