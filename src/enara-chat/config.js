// Frontend-side config for the ENARA chat module. Only a base URL — no
// secrets belong here. The backend issues short-lived tokens for Anam and
// Azure Speech; this file never holds an API key.
// Same-origin by default — the Vite dev server proxies /api to the local
// backend (see vite.config.js), and in production Caddy serves the site and
// proxies /api/enara to the Node server, so no absolute URL is needed.
export const ENARA_API_BASE = import.meta.env.VITE_ENARA_API_BASE || "/api/enara";

export const LANGUAGE_OPTIONS = [
  { value: "auto", label: "Auto" },
  { value: "en", label: "English" },
  { value: "ar_eg", label: "عربي مصري" },
  { value: "arabizi", label: "Arabizi" },
  { value: "code_switch", label: "عربي + English" },
];
