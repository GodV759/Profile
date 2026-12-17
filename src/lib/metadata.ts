import type { Metadata } from "next";
import { LANGUAGES, localizedPath, type Lang } from "@/lib/i18n";

/**
 * Absolute base for canonical and alternate URLs. Set NEXT_PUBLIC_SITE_URL to
 * the real domain; on Vercel the production URL is used otherwise.
 */
export const SITE_URL = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000")
);

/** Metadata for one page: its title, and links to itself in every language. */
export function pageMetadata(
  lang: Lang,
  path: string,
  extra: Metadata = {}
): Metadata {
  return {
    ...extra,
    alternates: {
      canonical: localizedPath(lang, path),
      languages: Object.fromEntries(
        LANGUAGES.map((l) => [l, localizedPath(l, path)])
      ),
    },
    openGraph: { locale: lang === "vi" ? "vi_VN" : "en_US", ...extra.openGraph },
  };
}
