"use client";

import { RECOMMENDATION_TONE, type AnalysisStatus } from "@matchflow/shared";
import Link from "next/link";
import { useI18n } from "@/lib/i18n/provider";
import type { ScoredAnalysis } from "@/lib/simulation";
import { Stamp } from "../ui/stamp";
import { ScorePill } from "./score-pill";

export function AnalysesTable({ rows, statuses }: { rows: ScoredAnalysis[]; statuses: ReadonlyMap<string, AnalysisStatus> }) {
  const { t } = useI18n();
  if (rows.length === 0) return <p className="py-10 text-center text-pencil">{t.dashboard.empty}</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-[15px]">
        <thead className="border-b-2 border-ink text-[13px] text-pencil">
          <tr>
            <th className="pl-0 pr-3 py-2 font-medium">{t.table.role}</th>
            <th className="px-3 py-2 font-medium">{t.table.score}</th>
            <th className="px-3 py-2 font-medium">{t.table.missing}</th>
            <th className="px-3 py-2 font-medium">{t.table.verdict}</th>
            <th className="pl-3 pr-0 py-2 font-medium">{t.table.status}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-rule">
          {rows.map(({ stored, analysis, delta }) => {
            const status = statuses.get(stored.vacancyId) ?? stored.status;
            return (
              <tr key={stored.vacancyId} className={status === "skipped" ? "text-pencil" : undefined}>
                <td className="pl-0 pr-3 py-3">
                  <Link href={`/analyses/${stored.vacancyId}`} className="font-display text-[17px] font-semibold leading-snug hover:text-action hover:underline">
                    {stored.requirements.title}
                  </Link>
                  <div className="text-[13px] text-pencil">
                    {stored.requirements.company}, {stored.requirements.location}
                  </div>
                </td>
                <td className="px-3 py-3">
                  <ScorePill score={analysis.matchScore} delta={delta} />
                </td>
                <td className="px-3 py-3 text-pencil">
                  {analysis.missingSkills.length === 0 ? "–" : <span className="mark-missing text-ink">{analysis.missingSkills.slice(0, 3).join(", ")}</span>}
                  {analysis.missingSkills.length > 3 ? ` ${t.table.more(analysis.missingSkills.length - 3)}` : ""}
                </td>
                <td className="px-3 py-3">
                  <Stamp tone={RECOMMENDATION_TONE[analysis.recommendation]} size="sm" rotate={-3}>
                    {t.verdict[analysis.recommendation]}
                  </Stamp>
                </td>
                <td className="pl-3 pr-0 py-3 whitespace-nowrap text-pencil">{t.status[status]}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
