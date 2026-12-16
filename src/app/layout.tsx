import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Nav from "@/components/Nav";
import PageAnimatePresence from "@/components/HOC/PageAnimatePresence";
import { Analytics } from "@vercel/analytics/react";
import { I18nProvider } from "@/lib/i18n";
import { LANG_COOKIE, parseLang } from "@/lib/lang";
import { cookies } from "next/headers";
export const metadata: Metadata = {
  title: "Haladie",
  description: "Profile of Haladie",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const lang = parseLang(cookies().get(LANG_COOKIE)?.value);

  return (
    <html lang={lang} suppressHydrationWarning>
      <head />
      <body className="flex flex-col items-center px-4">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <I18nProvider initialLang={lang}>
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
