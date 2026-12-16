// Shared by the server (root layout reads the cookie) and the client (I18nProvider writes it).
export const LANGUAGES = ["en", "vi"] as const;
export type Lang = (typeof LANGUAGES)[number];

export const LANG_COOKIE = "lang";
export const DEFAULT_LANG: Lang = "en";

export function parseLang(value: string | undefined): Lang {
  return (LANGUAGES as readonly string[]).includes(value ?? "")
    ? (value as Lang)
    : DEFAULT_LANG;
}
