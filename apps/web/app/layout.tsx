import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ModeBanner } from "@/components/mode-banner";
import "./globals.css";

export const metadata: Metadata = {
  title: "MatchFlow AI",
  description: "Analyse job postings, score your fit and draft a German cover letter.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh font-sans antialiased">
        <header className="border-b border-border bg-surface">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
            <Link href="/" className="flex items-center gap-2 whitespace-nowrap font-semibold">
              <span className="grid size-7 place-items-center rounded-lg bg-accent text-sm text-accent-fg">M</span>
              MatchFlow AI
            </Link>
            <nav className="flex items-center gap-1 text-sm">
              <Link href="/" className="hidden rounded-lg px-3 py-1.5 text-muted hover:bg-surface-muted hover:text-text sm:block">
                Dashboard
              </Link>
              <Link href="/analyses/new" className="whitespace-nowrap rounded-lg bg-accent px-3 py-1.5 font-medium text-accent-fg">
                New analysis
              </Link>
            </nav>
          </div>
        </header>
        <ModeBanner />
        <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">{children}</main>
      </body>
    </html>
  );
}
