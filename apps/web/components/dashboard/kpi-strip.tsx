"use client";

import type { ReactNode } from "react";
import type { Kpis } from "@/lib/kpis";
import { useI18n } from "@/lib/i18n/provider";
import { AnimatedNumber } from "../animated-number";

function Metric({ label, value, hint }: { label: string; value: ReactNode; hint: string }) {
  return (
    <div className="min-w-0 bg-surface px-5 py-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 truncate text-[31px] font-medium leading-tight tracking-tight">{value}</dd>
      <dd className="text-xs text-muted">{hint}</dd>
    </div>
  );
}

/** One strip with hairline dividers rather than four separate cards. */
export function KpiStrip({ kpis }: { kpis: Kpis }) {
  const { t } = useI18n();
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border lg:grid-cols-4">
      <Metric label={t.kpi.active} value={<AnimatedNumber value={kpis.active} />} hint={t.kpi.activeHint(kpis.skipped)} />
      <Metric
        label={t.kpi.avg}
        value={kpis.avgMatch === null ? "–" : <AnimatedNumber value={kpis.avgMatch} />}
        hint={t.kpi.avgHint}
      />
      <Metric label={t.kpi.applied} value={<AnimatedNumber value={kpis.applied} />} hint={t.kpi.appliedHint(kpis.shortlisted)} />
      <Metric
        label={t.kpi.gap}
        value={kpis.topGap?.skill ?? t.kpi.gapNone}
        hint={kpis.topGap ? t.kpi.gapHint(kpis.topGap.count) : " "}
      />
    </dl>
  );
}
