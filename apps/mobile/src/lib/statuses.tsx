import type { AnalysisStatus } from "@matchflow/shared";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { api } from "./api";

interface StatusesValue {
  /** Local overrides on top of what the server returned, so every screen agrees instantly. */
  overrides: ReadonlyMap<string, AnalysisStatus>;
  statusOf: (item: { vacancyId: string; status: AnalysisStatus }) => AnalysisStatus;
  move: (vacancyId: string, from: AnalysisStatus, to: AnalysisStatus) => Promise<boolean>;
}

const StatusesContext = createContext<StatusesValue | null>(null);

export function StatusesProvider({ children }: { children: ReactNode }) {
  const [overrides, setOverrides] = useState<ReadonlyMap<string, AnalysisStatus>>(new Map());

  const statusOf = useCallback(
    (item: { vacancyId: string; status: AnalysisStatus }) => overrides.get(item.vacancyId) ?? item.status,
    [overrides],
  );

  /** Optimistic: the card leaves at once; a failed save puts it back and returns false. */
  const move = useCallback(async (vacancyId: string, from: AnalysisStatus, to: AnalysisStatus) => {
    setOverrides((m) => new Map(m).set(vacancyId, to));
    try {
      await api.updateStatus(vacancyId, to);
      return true;
    } catch {
      setOverrides((m) => new Map(m).set(vacancyId, from));
      return false;
    }
  }, []);

  const value = useMemo(() => ({ overrides, statusOf, move }), [overrides, statusOf, move]);
  return <StatusesContext.Provider value={value}>{children}</StatusesContext.Provider>;
}

export function useStatuses(): StatusesValue {
  const ctx = useContext(StatusesContext);
  if (!ctx) throw new Error("useStatuses must be used inside StatusesProvider");
  return ctx;
}
