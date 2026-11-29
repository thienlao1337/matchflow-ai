import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { SwipeDecision } from "./swipe";

type Decision = Exclude<SwipeDecision, "reset">;

interface DecisionsValue {
  decisions: ReadonlyMap<string, Decision>;
  decide: (vacancyId: string, decision: Decision) => void;
  reset: () => void;
}

const DecisionsContext = createContext<DecisionsValue | null>(null);

/** Swipe decisions for this session (shortlist / dismiss), shared by feed and shortlist tabs. */
export function DecisionsProvider({ children }: { children: ReactNode }) {
  const [decisions, setDecisions] = useState<ReadonlyMap<string, Decision>>(new Map());

  const decide = useCallback((vacancyId: string, decision: Decision) => {
    setDecisions((prev) => new Map(prev).set(vacancyId, decision));
  }, []);
  const reset = useCallback(() => setDecisions(new Map()), []);

  // Stable value: consumers re-render only when decisions change.
  const value = useMemo(() => ({ decisions, decide, reset }), [decisions, decide, reset]);
  return <DecisionsContext.Provider value={value}>{children}</DecisionsContext.Provider>;
}

export function useDecisions(): DecisionsValue {
  const ctx = useContext(DecisionsContext);
  if (!ctx) throw new Error("useDecisions must be used inside DecisionsProvider");
  return ctx;
}
