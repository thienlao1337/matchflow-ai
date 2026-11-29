import { getServices } from "@/lib/services";

/** Makes demo mode explicit, so nobody mistakes rule-based output for the LLM. */
export async function ModeBanner() {
  const { storage, analyzer } = await getServices();
  if (storage === "postgres" && analyzer.mode === "llm") return null;
  const parts = [
    analyzer.mode === "offline" ? "rule-based analyzer (no ANTHROPIC_API_KEY)" : "Claude analyzer",
    storage === "memory" ? "in-memory storage (no DATABASE_URL)" : "Postgres",
  ];
  return (
    <div className="border-b border-warn/30 bg-warn-bg text-warn">
      <p className="mx-auto max-w-6xl px-4 py-2 text-xs">
        <strong>Demo mode:</strong> {parts.join(" · ")}. Data resets on restart.
      </p>
    </div>
  );
}
