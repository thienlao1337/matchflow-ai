"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import type { Theme } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/provider";
import { LocaleSwitch } from "./locale-switch";
import { ThemeToggle } from "./theme-toggle";

/**
 * Brand row on the dusk sky, then register tabs (Registerkarten) on the folder.
 * The active tab shares the sheet's colour and covers its top border, so it joins the page.
 */
export function AppHeader({ theme }: { theme: Theme | null }) {
  const { t } = useI18n();
  const path = usePathname();
  const tabs = [
    { href: "/" as const, label: t.nav.dashboard, active: path === "/" || (path.startsWith("/analyses/") && path !== "/analyses/new") },
    { href: "/analyses/new" as const, label: t.nav.newAnalysis, active: path === "/analyses/new" },
  ];
  return (
    <header>
      <div className="flex items-center justify-between gap-3 py-4">
        <Link href="/" className="flex items-center gap-2.5 text-white">
          <Logo />
          <span className="font-display text-[22px] font-extrabold tracking-tight">MatchFlow</span>
        </Link>
        <div className="flex items-center gap-2">
          <LocaleSwitch />
          <ThemeToggle initial={theme} />
        </div>
      </div>
      <nav aria-label="MatchFlow" className="-mb-px flex items-end gap-1">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={tab.active ? "page" : undefined}
            className={cn(
              "relative rounded-t-[20px] border px-5 font-display text-[16px] font-bold transition-colors",
              tab.active
                ? "z-10 border-rule border-b-sheet bg-sheet py-2.5 text-ink"
                : "border-transparent bg-black/40 py-2 text-white hover:bg-black/55",
            )}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

/** A folded sheet with a highlighter stroke: the product in one mark. */
function Logo() {
  return (
    <svg viewBox="0 0 28 28" className="size-7" aria-hidden>
      <path d="M6 3h12l5 5v17H6z" className="fill-white stroke-white" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M18 3v5h5" className="fill-none stroke-[#25272c]" strokeWidth="1.6" strokeLinejoin="round" />
      <rect x="9" y="12" width="11" height="4" rx="1" className="fill-marker" transform="rotate(-4 14 14)" />
      <path d="M9.5 20.5h7" className="stroke-[#25272c]" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
