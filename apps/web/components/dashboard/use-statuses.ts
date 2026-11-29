"use client";

import type { AnalysisStatus, StoredAnalysis } from "@matchflow/shared";
import { useCallback, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n/provider";
import { useToast } from "../ui/toast";

/** Optimistic status changes: the board moves at once, a failed PATCH moves it back. */
export function useStatuses(analyses: readonly StoredAnalysis[]) {
  const [statuses, setStatuses] = useState<ReadonlyMap<string, AnalysisStatus>>(
    () => new Map(analyses.map((a) => [a.vacancyId, a.status])),
  );
  const current = useRef(statuses);
  current.current = statuses;
  const toast = useToast();
  const { t } = useI18n();

  const move = useCallback(
    async (vacancyId: string, status: AnalysisStatus) => {
      const previous = current.current.get(vacancyId);
      setStatuses((m) => new Map(m).set(vacancyId, status));
      try {
        const res = await fetch(`/api/analyses/${vacancyId}`, {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ status }),
        });
        if (!res.ok) throw new Error(`PATCH failed with ${res.status}`);
      } catch {
        if (previous) setStatuses((m) => new Map(m).set(vacancyId, previous));
        toast(t.board.failed, "error");
      }
    },
    [t, toast],
  );

  return { statuses, move };
}
