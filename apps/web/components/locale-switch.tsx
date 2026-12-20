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
    <div role="group" aria-label={t.nav.language} className={cn("flex items-center font-display text-[15px]", pending && "opacity-60")}>
      {LOCALES.map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 ? <span className="px-1 text-white/60" aria-hidden>/</span> : null}
          <button
            type="button"
            aria-pressed={l === locale}
            onClick={() => {
              document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
              startTransition(() => router.refresh());
            }}
            className={cn(
              "rounded px-1.5 py-0.5 font-bold uppercase",
              l === locale ? "text-white underline decoration-2 underline-offset-4" : "text-white/85 hover:text-white",
            )}
          >
            {l}
          </button>
        </span>
      ))}
    </div>
  );
}
