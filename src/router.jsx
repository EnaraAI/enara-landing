import { useCallback, useEffect, useMemo, useState } from "react";
import { RouterContext, isInternal, langOf, useRouter, withLang } from "./routerContext.js";

// A small client-side router: the site has a handful of static pages, so the
// History API is enough. The hosting server already serves index.html for
// every path, so deep links like /tutor work on a fresh load too.

function normalise(pathname) {
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed || "/";
}

function scrollToHash(hash, smooth) {
  if (hash) {
    const el = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (el) {
      el.scrollIntoView({ behavior: smooth ? "smooth" : "instant", block: "start" });
      return;
    }
  }
  window.scrollTo({ top: 0, behavior: "instant" });
}

export function RouterProvider({ children }) {
  const [location, setLocation] = useState(() => ({
    path: normalise(window.location.pathname),
    hash: window.location.hash,
    smooth: false,
    scroll: Boolean(window.location.hash),
  }));

  useEffect(() => {
    function onPop() {
      const path = normalise(window.location.pathname);
      setLocation((current) =>
        current.path === path ? current : { path, hash: "", smooth: false, scroll: true }
      );
    }
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (!location.scroll) return undefined;
    const frame = window.requestAnimationFrame(() => scrollToHash(location.hash, location.smooth));
    return () => window.cancelAnimationFrame(frame);
  }, [location]);

  const navigate = useCallback((to) => {
    const url = new URL(to, window.location.origin);
    const path = normalise(url.pathname);
    const samePage = path === normalise(window.location.pathname);
    window.history.pushState({}, "", `${url.pathname}${url.search}${url.hash}`);
    setLocation({ path, hash: url.hash, smooth: samePage, scroll: true, at: Date.now() });
  }, []);

  const value = useMemo(() => ({ path: location.path, navigate }), [location.path, navigate]);
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

// <Link to="/tutor"> for pages of this site; anything else renders a plain <a>.
// Internal links stay in the current language: on the Arabic site "/tutor"
// becomes "/ar/tutor". Pass `lang` to link into a specific language instead.
export function Link({ to: rawTo, lang, onClick, children, ...props }) {
  const { navigate, path } = useRouter();
  const to = withLang(rawTo, lang ?? langOf(path));

  if (!isInternal(to)) {
    return (
      <a href={to} onClick={onClick} {...props}>
        {children}
      </a>
    );
  }

  function handleClick(e) {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(to);
  }

  return (
    <a href={to} onClick={handleClick} {...props}>
      {children}
    </a>
  );
}
