// Shared by the server (layouts, pages, middleware) and the client.
export const LANGUAGES = ["en", "vi"] as const;
export type Lang = (typeof LANGUAGES)[number];

export const DEFAULT_LANG: Lang = "en";
/** Remembers the last language visited, so "/" sends people back to it. */
export const LANG_COOKIE = "lang";

export function isLang(value: unknown): value is Lang {
  return (LANGUAGES as readonly unknown[]).includes(value);
}

/** "/about" in Vietnamese → "/vi/about"; "/" → "/vi". */
export function localizedPath(lang: Lang, path: string) {
  return path === "/" ? `/${lang}` : `/${lang}${path}`;
}

/** Swaps the language segment of a localized pathname: "/en/about" → "/vi/about". */
export function switchLangPath(pathname: string, lang: Lang) {
  const [, first, ...rest] = pathname.split("/");
  const tail = isLang(first) ? rest : [first, ...rest].filter(Boolean);
  return localizedPath(lang, tail.length ? `/${tail.join("/")}` : "/");
}

/** "/vi/about" → "/about"; the route without its language segment. */
export function stripLang(pathname: string) {
  const [, first, ...rest] = pathname.split("/");
  if (!isLang(first)) return pathname;
  return rest.length ? `/${rest.join("/")}` : "/";
}
