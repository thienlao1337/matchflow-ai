import { getServerI18n } from "@/lib/i18n/server";
import { getServices } from "@/lib/services";

/** A pencilled note at the top of the sheet: demo mode is explicit, never mistaken for the LLM. */
export async function ModeBanner() {
  const [{ storage, analyzer }, { t }] = await Promise.all([getServices(), getServerI18n()]);
  if (storage === "postgres" && analyzer.mode === "llm") return null;
  const parts = [
    analyzer.mode === "offline" ? t.demo.offline : t.demo.llm(analyzer.label),
    storage === "memory" ? t.demo.memory : t.demo.postgres,
  ];
  return (
    <p className="flex gap-2 border-b border-dashed border-rule px-4 py-2 text-[13px] text-pencil sm:px-8">
      <svg viewBox="0 0 16 16" className="mt-0.5 size-3.5 shrink-0" aria-hidden>
        <path d="M11 2.5l2.5 2.5L6 12.5 3 13l.5-3z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
      <span>
        <strong className="font-semibold text-ink">{t.demo.banner}:</strong> {parts.join(", ")}. {t.demo.resets}
      </span>
    </p>
  );
}
