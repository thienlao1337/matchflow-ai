"use client";

import type { ReactNode } from "react";
import type { Kpis } from "@/lib/kpis";
import { useI18n } from "@/lib/i18n/provider";
import { AnimatedNumber } from "../animated-number";

function Metric({ label, value, hint }: { label: string; value: ReactNode; hint: string }) {
  return (
    <div className="min-w-0 bg-sheet py-3 pr-4 sm:pl-5 sm:first:pl-0">
      <dt className="text-[13px] text-pencil">{label}</dt>
      <dd className="truncate font-display text-[39px] font-semibold leading-none tracking-tight">{value}</dd>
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
        value={kpis.topGap ? <span className="mark-missing">{kpis.topGap.skill}</span> : t.kpi.gapNone}
        hint={kpis.topGap ? t.kpi.gapHint(kpis.topGap.count) : " "}
      />
    </dl>
  );
}
