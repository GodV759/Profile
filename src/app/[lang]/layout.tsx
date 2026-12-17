import "../globals.css";
import PageAnimatePresence from "@/components/HOC/PageAnimatePresence";
import Nav from "@/components/Nav";
import { ThemeProvider } from "@/components/theme-provider";
import { LANGUAGES, type Lang } from "@/lib/i18n";
import { I18nProvider } from "@/lib/i18n/provider";
import { SITE_URL } from "@/lib/metadata";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: SITE_URL,
  title: { default: "Haladie", template: "%s | Haladie" },
  description: "Profile of Haladie",
};

// Build /en and /vi ahead of time; any other first segment is a 404.
export function generateStaticParams() {
  return LANGUAGES.map((lang) => ({ lang }));
}
export const dynamicParams = false;

/**
 * The root layout. It lives under [lang] so <html lang> is right in the HTML
 * the server sends, and every page can be rendered statically per language.
 */
export default function RootLayout({
  children,
  params: { lang },
}: Readonly<{
  children: React.ReactNode;
  params: { lang: Lang };
}>) {
  return (
    <html lang={lang} suppressHydrationWarning>
      <body className="flex flex-col items-center px-4">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <I18nProvider lang={lang}>
            <Analytics />
            <SpeedInsights />
            <PageAnimatePresence>{children}</PageAnimatePresence>
            <Nav />
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
