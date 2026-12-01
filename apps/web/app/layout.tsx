import "@fontsource/barlow/latin-400.css";
import "@fontsource/barlow/latin-500.css";
import "@fontsource/barlow/latin-600.css";
import "@fontsource/barlow-semi-condensed/latin-500.css";
import "@fontsource/barlow-semi-condensed/latin-600.css";
import "@fontsource/barlow-semi-condensed/latin-700.css";
import "@fontsource-variable/source-serif-4/index.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getLocale, getTheme } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: "MatchFlow AI",
  description: "Analyse job postings, score your fit and draft a German cover letter.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [locale, theme] = await Promise.all([getLocale(), getTheme()]);
  return (
    <html lang={locale} {...(theme ? { "data-theme": theme } : {})}>
      <body className="min-h-dvh font-sans text-[16px] antialiased">{children}</body>
    </html>
  );
}
