"use client";

import { useState } from "react";
import { THEME_COOKIE, type Theme } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/provider";

function effectiveTheme(initial: Theme | null): Theme {
  if (initial) return initial;
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Without a saved choice the page follows the OS; the first click saves an explicit one. */
export function ThemeToggle({ initial }: { initial: Theme | null }) {
  const { t } = useI18n();
  const [theme, setTheme] = useState<Theme | null>(initial);
  const current = effectiveTheme(theme);
  const next: Theme = current === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => {
        document.documentElement.dataset.theme = next;
        document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
        setTheme(next);
      }}
      aria-label={next === "dark" ? t.nav.themeToDark : t.nav.themeToLight}
      title={next === "dark" ? t.nav.themeToDark : t.nav.themeToLight}
      className="grid size-8 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-muted hover:text-text"
      suppressHydrationWarning
    >
      {/* Icons are swapped with CSS so the server render matches before hydration. */}
      <svg viewBox="0 0 20 20" className="size-4.5 dark:hidden" aria-hidden>
        <path d="M15.5 12.4A6.5 6.5 0 0 1 7.6 4.5a6.5 6.5 0 1 0 7.9 7.9Z" fill="currentColor" />
      </svg>
      <svg viewBox="0 0 20 20" className="hidden size-4.5 dark:block" aria-hidden>
        <circle cx="10" cy="10" r="3.5" fill="currentColor" />
        <path
          d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6 16 16M4 16l1.4-1.4M14.6 5.4 16 4"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}
