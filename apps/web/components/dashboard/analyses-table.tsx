"use client";

import { RECOMMENDATION_TONE, type AnalysisStatus } from "@matchflow/shared";
import Link from "next/link";
import { useI18n } from "@/lib/i18n/provider";
import type { ScoredAnalysis } from "@/lib/simulation";
import { Badge } from "../ui/badge";
import { ScorePill } from "./score-pill";

export function AnalysesTable({ rows, statuses }: { rows: ScoredAnalysis[]; statuses: ReadonlyMap<string, AnalysisStatus> }) {
  const { t } = useI18n();
  if (rows.length === 0) return <p className="py-10 text-center text-sm text-muted">{t.dashboard.empty}</p>;
  return (
    <div className="-mx-5 overflow-x-auto">
      <table className="w-full min-w-[620px] text-left text-sm">
        <thead className="border-b border-border text-xs text-muted">
          <tr>
            <th className="px-5 py-2 font-medium">{t.table.role}</th>
            <th className="px-3 py-2 font-medium">{t.table.score}</th>
            <th className="px-3 py-2 font-medium">{t.table.missing}</th>
            <th className="px-3 py-2 font-medium">{t.table.verdict}</th>
            <th className="px-5 py-2 font-medium">{t.table.status}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map(({ stored, analysis, delta }) => {
            const status = statuses.get(stored.vacancyId) ?? stored.status;
            return (
              <tr key={stored.vacancyId} className={status === "skipped" ? "text-muted" : undefined}>
                <td className="px-5 py-3">
                  <Link href={`/analyses/${stored.vacancyId}`} className="font-medium hover:text-accent">
                    {stored.requirements.title}
                  </Link>
                  <div className="text-xs text-muted">
                    {stored.requirements.company}, {stored.requirements.location}
                  </div>
                </td>
                <td className="px-3 py-3">
                  <ScorePill score={analysis.matchScore} delta={delta} />
                </td>
                <td className="px-3 py-3 text-muted">
                  {analysis.missingSkills.length === 0 ? "–" : analysis.missingSkills.slice(0, 3).join(", ")}
                  {analysis.missingSkills.length > 3 ? ` ${t.table.more(analysis.missingSkills.length - 3)}` : ""}
                </td>
                <td className="px-3 py-3">
                  <Badge tone={RECOMMENDATION_TONE[analysis.recommendation]}>{t.verdict[analysis.recommendation]}</Badge>
                </td>
                <td className="px-5 py-3 whitespace-nowrap text-muted">{t.status[status]}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
