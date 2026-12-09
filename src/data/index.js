import * as contentEn from "./content.js";
import * as contentAr from "./content.ar.js";
import { pages as pagesEn } from "./pages.js";
import { pages as pagesAr } from "./pages.ar.js";
import { legalPages as legalEn } from "./legal.js";
import { legalPages as legalAr } from "./legal.ar.js";
import { integration as integrationEn } from "./integration.js";
import { integration as integrationAr } from "./integration.ar.js";
import { ui } from "./ui.js";
import { useLang } from "../routerContext.js";

// All site copy, by language. Components call useContent() and get the
// English or Arabic version depending on whether the path is under /ar.
const DATA = {
  en: { ...contentEn, pages: pagesEn, legalPages: legalEn, integration: integrationEn, ui: ui.en, lang: "en" },
  ar: { ...contentAr, pages: pagesAr, legalPages: legalAr, integration: integrationAr, ui: ui.ar, lang: "ar" },
};

export function contentFor(lang) {
  return DATA[lang] || DATA.en;
}

export function useContent() {
  return contentFor(useLang());
}
