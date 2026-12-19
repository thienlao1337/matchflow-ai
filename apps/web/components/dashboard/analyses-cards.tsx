"use client";

import { RECOMMENDATION_TONE, type AnalysisStatus } from "@matchflow/shared";
import Link from "next/link";
import { useI18n } from "@/lib/i18n/provider";
import type { ScoredAnalysis } from "@/lib/simulation";
import { Stamp } from "../ui/stamp";
import { MissingSkills } from "./missing-skills";
import { ScorePill } from "./score-pill";

/** Phone layout of the analyses table: one ruled entry per vacancy, nothing hidden behind a sideways scroll. */
export function AnalysesCards({ rows, statuses }: { rows: ScoredAnalysis[]; statuses: ReadonlyMap<string, AnalysisStatus> }) {
  const { t } = useI18n();
  return (
    <ul className="divide-y divide-rule border-t-2 border-ink">
      {rows.map(({ stored, analysis, delta }) => {
        const status = statuses.get(stored.vacancyId) ?? stored.status;
        return (
          <li key={stored.vacancyId} className={status === "skipped" ? "py-4 text-pencil" : "py-4"}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link href={`/analyses/${stored.vacancyId}`} className="font-display text-[17px] font-semibold leading-snug hover:text-action hover:underline">
                  {stored.requirements.title}
                </Link>
                <div className="text-[13px] text-pencil">
                  {stored.requirements.company}, {stored.requirements.location}
                </div>
              </div>
              <ScorePill score={analysis.matchScore} delta={delta} />
            </div>
            <div className="mt-2 text-[14px]">
              <div className="text-[12px] text-pencil">{t.table.missing}</div>
              <MissingSkills skills={analysis.missingSkills} />
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <Stamp tone={RECOMMENDATION_TONE[analysis.recommendation]} size="sm" rotate={-3}>
                {t.verdict[analysis.recommendation]}
              </Stamp>
              <span className="text-[13px] text-pencil">{t.status[status]}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
