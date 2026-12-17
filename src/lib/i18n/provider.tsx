"use client";

import { createContext, useContext } from "react";
import { getDictionary, type Dictionary } from "./dictionaries";
import type { Lang } from "./lang";

type I18nContextValue = { lang: Lang; t: Dictionary };

const I18nContext = createContext<I18nContextValue | null>(null);

/**
 * Gives client components the language of the current URL. The language comes
 * from the [lang] route segment; switching it means navigating to another URL.
 */
export function I18nProvider({
  lang,
  children,
}: {
  lang: Lang;
  children: React.ReactNode;
}) {
  return (
    <I18nContext.Provider value={{ lang, t: getDictionary(lang) }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
