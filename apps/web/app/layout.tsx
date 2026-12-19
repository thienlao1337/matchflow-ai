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
import { getLocale, getServerI18n, getTheme } from "@/lib/i18n/server";

const SITE_URL = "https://matchflow-ai.vercel.app";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getServerI18n();
  return {
    metadataBase: new URL(SITE_URL),
    title: t.meta.title,
    description: t.meta.description,
    openGraph: {
      type: "website",
      siteName: "MatchFlow AI",
      title: t.meta.title,
      description: t.meta.description,
      url: "/",
      locale: locale === "de" ? "de_DE" : "en_GB",
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [locale, theme] = await Promise.all([getLocale(), getTheme()]);
  return (
    <html lang={locale} {...(theme ? { "data-theme": theme } : {})}>
      <body className="min-h-dvh font-sans text-[16px] antialiased">{children}</body>
    </html>
  );
}
