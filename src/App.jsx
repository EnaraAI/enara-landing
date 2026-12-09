import { useEffect, useState } from "react";
import Nav from "./components/Nav.jsx";
import Footer from "./components/Footer.jsx";
import PageTemplate from "./components/page/PageTemplate.jsx";
import HomePage from "./pages/HomePage.jsx";
import DemoPage from "./pages/DemoPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import LegalPage from "./pages/LegalPage.jsx";
import IntegrationPage from "./pages/IntegrationPage.jsx";
import { integration } from "./data/integration.js";
import { legalPages } from "./data/legal.js";
import { pages } from "./data/pages.js";
import { RouterProvider } from "./router.jsx";
import { useRouter } from "./routerContext.js";

const HOME_TITLE = "Enara · The self-evolving learning ecosystem for MENA";
const HOME_DESCRIPTION =
  "Enara is the first self-evolving learning ecosystem for MENA: a live avatar tutor in Arabic and English, evidence of mastery for teachers, and tools for schools, centres, parents and students.";

const fixedPages = {
  "/": { render: () => <HomePage />, title: HOME_TITLE, description: HOME_DESCRIPTION },
  "/demo": {
    render: () => <DemoPage />,
    title: "Book a demo · Enara",
    description: "See Enara with your own curriculum. Book a guided walkthrough for your school, centre or academy.",
  },
  "/integration": {
    render: () => <IntegrationPage />,
    title: `${integration.metaTitle} · Enara`,
    description: integration.description,
  },
};

function resolve(path) {
  if (fixedPages[path]) return fixedPages[path];
  const page = pages[path];
  if (page) {
    return {
      render: () => <PageTemplate page={page} />,
      title: `${page.metaTitle} · Enara`,
      description: page.description,
    };
  }
  const legal = legalPages[path];
  if (legal) {
    return { render: () => <LegalPage page={legal} />, title: `${legal.metaTitle} · Enara`, description: legal.description };
  }
  return { render: () => <NotFoundPage />, title: "Page not found · Enara", description: HOME_DESCRIPTION };
}

function Routes() {
  const { path } = useRouter();
  const { render, title, description } = resolve(path);

  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [title, description]);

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
  return (
    <div className="flex min-h-screen items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
        <p className="text-sm font-medium text-slate-500">Opening your course…</p>
      </div>
    </div>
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
      <a href="#main" className="skip-link">
        Skip to main content
      </a>
      <Nav />
      <Routes />
      <Footer />
    </RouterProvider>
  );
}
