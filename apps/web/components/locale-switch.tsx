"use client";

import { LOCALES } from "@matchflow/shared";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { cn } from "@/lib/cn";
import { LOCALE_COOKIE } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/provider";

export function LocaleSwitch() {
  const { locale, t } = useI18n();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <div role="group" aria-label={t.nav.language} className={cn("flex rounded-lg bg-surface-muted p-0.5", pending && "opacity-60")}>
      {LOCALES.map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={l === locale}
          onClick={() => {
            document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
            startTransition(() => router.refresh());
          }}
          className={cn(
            "rounded-md px-2 py-1 text-xs font-medium uppercase transition-colors",
            l === locale ? "bg-surface text-text shadow-sm" : "text-muted hover:text-text",
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
