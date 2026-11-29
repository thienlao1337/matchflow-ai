"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import type { Theme } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/provider";
import { LocaleSwitch } from "./locale-switch";
import { ThemeToggle } from "./theme-toggle";

export function AppHeader({ theme }: { theme: Theme | null }) {
  const { t } = useI18n();
  const path = usePathname();
  const link = (active: boolean) =>
    cn(
      "rounded-lg px-3 py-1.5 text-sm transition-colors",
      active ? "bg-surface-muted font-medium text-text" : "text-muted hover:text-text",
    );
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2.5 sm:gap-4">
        <Link href="/" className="mr-auto flex items-center gap-2 whitespace-nowrap font-semibold">
          <Logo />
          <span>MatchFlow</span>
        </Link>
        <nav className="flex items-center gap-1">
          <Link href="/" className={cn(link(path === "/"), "hidden sm:block")}>
            {t.nav.dashboard}
          </Link>
          <Link href="/analyses/new" className={link(path === "/analyses/new")}>
            {t.nav.newAnalysis}
          </Link>
        </nav>
        <div className="flex items-center gap-1.5 border-l border-border pl-2 sm:pl-4">
          <LocaleSwitch />
          <ThemeToggle initial={theme} />
        </div>
      </div>
    </header>
  );
}

/** Two offset bars: a vacancy and a profile lining up. */
function Logo() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
      <rect x="2" y="5" width="13" height="5" rx="2.5" className="fill-accent" />
      <rect x="9" y="14" width="13" height="5" rx="2.5" className="fill-text" />
    </svg>
  );
}
