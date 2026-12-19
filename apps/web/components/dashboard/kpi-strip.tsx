"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Kpis } from "@/lib/kpis";
import { useI18n } from "@/lib/i18n/provider";
import { AnimatedNumber } from "../animated-number";

function Metric({ label, value, hint, wordy = false }: { label: string; value: ReactNode; hint: string; wordy?: boolean }) {
  // A skill name like "Kubernetes" doesn't fit a phone's half-width column at full size.
  const size = wordy ? "break-words text-[27px] sm:truncate sm:text-[39px]" : "truncate text-[39px]";
  return (
    <div className="min-w-0 bg-sheet py-3 pr-4 sm:pl-5 sm:first:pl-0">
      <dt className="text-[13px] text-pencil">{label}</dt>
      <dd className={cn("font-display font-semibold leading-none tracking-tight", size)}>{value}</dd>
      <dd className="mt-1 text-[13px] text-pencil">{hint}</dd>
    </div>
  );
}

/** One ruled line of figures, like the header of a form — not four boxes. */
export function KpiStrip({ kpis }: { kpis: Kpis }) {
  const { t } = useI18n();
  return (
    <dl className="grid grid-cols-2 gap-x-px gap-y-px border-y border-rule bg-rule sm:grid-cols-4">
      <Metric label={t.kpi.active} value={<AnimatedNumber value={kpis.active} />} hint={t.kpi.activeHint(kpis.skipped)} />
      <Metric
        label={t.kpi.avg}
        value={kpis.avgMatch === null ? "–" : <AnimatedNumber value={kpis.avgMatch} />}
        hint={t.kpi.avgHint}
      />
      <Metric label={t.kpi.applied} value={<AnimatedNumber value={kpis.applied} />} hint={t.kpi.appliedHint(kpis.shortlisted)} />
      <Metric
        label={t.kpi.gap}
        wordy
        value={kpis.topGap ? <span className="mark-missing">{kpis.topGap.skill}</span> : t.kpi.gapNone}
        hint={kpis.topGap ? t.kpi.gapHint(kpis.topGap.count) : " "}
      />
    </dl>
  );
}
