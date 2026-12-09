import { createContext, useContext } from "react";

export const RouterContext = createContext({ path: "/", navigate: () => {} });

export function useRouter() {
  return useContext(RouterContext);
}

export function isInternal(to) {
  return typeof to === "string" && to.startsWith("/") && !to.startsWith("//");
}

// Language comes from the path: the Arabic site lives under /ar.
export function langOf(path) {
  return path === "/ar" || path.startsWith("/ar/") ? "ar" : "en";
}

// "/ar/tutor" -> "/tutor", "/ar" -> "/"; English paths are returned unchanged.
export function stripLang(path) {
  if (langOf(path) !== "ar") return path;
  return path.slice(3) || "/";
}

// Puts an internal link in the given language: "/tutor" -> "/ar/tutor",
// "/" -> "/ar", "/#avatar" -> "/ar#avatar". Links already under /ar and
// links to other sites are returned unchanged.
export function withLang(to, lang) {
  if (lang !== "ar" || !isInternal(to)) return to;
  if (/^\/ar(?=$|[/?#])/.test(to)) return to;
  if (to === "/" || to.startsWith("/#") || to.startsWith("/?")) return `/ar${to.slice(1)}`;
  return `/ar${to}`;
}

export function useLang() {
  return langOf(useContext(RouterContext).path);
}
