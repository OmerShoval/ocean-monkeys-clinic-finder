"use client";

import { createContext, useContext, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";

export type Lang = "he" | "en";

interface LangCtxValue { lang: Lang; setLang: (l: Lang) => void }
const LangCtx = createContext<LangCtxValue>({ lang: "he", setLang: () => {} });

/** `?lang=en` opens the site in English; the button still switches it. */
const noChange = () => () => {};
const askedLang = (): Lang => (new URLSearchParams(window.location.search).get("lang") === "en" ? "en" : "he");

export function LangProvider({ children }: { children: ReactNode }) {
  const asked = useSyncExternalStore(noChange, askedLang, (): Lang => "he");
  const [picked, setLang] = useState<Lang | null>(null);
  const lang = picked ?? asked;
  return <LangCtx.Provider value={{ lang, setLang }}>{children}</LangCtx.Provider>;
}

export const useLang = () => useContext(LangCtx);
