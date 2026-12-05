import { useEffect, useState } from "react";
import Nav from "./components/Nav.jsx";
import Hero from "./components/Hero.jsx";
import TrustedBy from "./components/TrustedBy.jsx";
import Challenge from "./components/Challenge.jsx";
import Delivers from "./components/Delivers.jsx";
import Capabilities from "./components/Capabilities.jsx";
import HowItWorks from "./components/HowItWorks.jsx";
import AvatarExperience from "./components/AvatarExperience.jsx";
import InstitutionTrust from "./components/InstitutionTrust.jsx";
import LearningCenters from "./components/LearningCenters.jsx";
import FinalCta from "./components/FinalCta.jsx";
import Footer from "./components/Footer.jsx";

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
    <>
      <a href="#main" className="skip-link">
        Skip to main content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <TrustedBy />
        <Challenge />
        <Delivers />
        <Capabilities />
        <HowItWorks />
        <AvatarExperience />
        <InstitutionTrust />
        <LearningCenters />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
