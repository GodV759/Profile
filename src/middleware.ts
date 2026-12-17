import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LANG, LANG_COOKIE, isLang, localizedPath } from "@/lib/i18n/lang";

const ONE_YEAR = 60 * 60 * 24 * 365;

/**
 * Every page lives under /en or /vi. A URL without a language ("/", "/about")
 * is redirected to the language last visited, or English. Visiting a localized
 * URL remembers its language in a cookie for next time.
 */
export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const first = pathname.split("/")[1];

  if (isLang(first)) {
    const res = NextResponse.next();
    if (req.cookies.get(LANG_COOKIE)?.value !== first) {
      res.cookies.set(LANG_COOKIE, first, {
        path: "/",
        maxAge: ONE_YEAR,
        sameSite: "lax",
      });
    }
    return res;
  }

  const saved = req.cookies.get(LANG_COOKIE)?.value;
  const lang = isLang(saved) ? saved : DEFAULT_LANG;
  const url = req.nextUrl.clone();
  url.pathname = localizedPath(lang, pathname);
  url.search = search;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals, Vercel analytics and files with an extension
  // (/porsche.glb, /avatar.gif, /favicon.ico...).
  matcher: ["/((?!_next|_vercel|api|.*\\..*).*)"],
};
