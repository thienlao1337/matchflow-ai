import { getServerI18n } from "@/lib/i18n/server";
import { getServices } from "@/lib/services";

/** Makes demo mode explicit, so nobody mistakes rule-based output for the LLM. */
export async function ModeBanner() {
  const [{ storage, analyzer }, { t }] = await Promise.all([getServices(), getServerI18n()]);
  if (storage === "postgres" && analyzer.mode === "llm") return null;
  const parts = [
    analyzer.mode === "offline" ? t.demo.offline : t.demo.llm(analyzer.label),
    storage === "memory" ? t.demo.memory : t.demo.postgres,
  ];
  return (
    <div className="border-b border-warn/25 bg-warn-bg text-warn">
      <p className="mx-auto max-w-6xl px-4 py-1.5 text-xs">
        <strong className="font-semibold">{t.demo.banner}:</strong> {parts.join(", ")}. {t.demo.resets}
      </p>
    </div>
  );
}
