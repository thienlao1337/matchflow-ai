"use client";

import { ANALYSIS_STATUSES, RECOMMENDATION_TONE, type AnalysisStatus } from "@matchflow/shared";
import Link from "next/link";
import { memo } from "react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n/provider";
import type { ScoredAnalysis } from "@/lib/simulation";
import { Stamp } from "../ui/stamp";
import { ScorePill } from "./score-pill";

type Move = (vacancyId: string, status: AnalysisStatus) => void;
type ActionKey = "shortlist" | "apply" | "skip" | "restore" | "unapply";

/** The one-click moves that make sense from each column. */
const NEXT: Record<AnalysisStatus, ReadonlyArray<{ action: ActionKey; to: AnalysisStatus; primary?: boolean }>> = {
  to_review: [
    { action: "shortlist", to: "shortlisted", primary: true },
    { action: "skip", to: "skipped" },
  ],
  shortlisted: [
    { action: "apply", to: "applied", primary: true },
    { action: "skip", to: "skipped" },
  ],
  applied: [{ action: "unapply", to: "shortlisted" }],
  skipped: [{ action: "restore", to: "to_review" }],
};

export function AnalysesBoard({
  rows,
  statuses,
  onMove,
}: {
  rows: ScoredAnalysis[];
  statuses: ReadonlyMap<string, AnalysisStatus>;
  onMove: Move;
}) {
  const { t } = useI18n();
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {ANALYSIS_STATUSES.map((column) => {
        const cards = rows
          .filter((r) => (statuses.get(r.stored.vacancyId) ?? r.stored.status) === column)
          .sort((a, b) => b.analysis.matchScore - a.analysis.matchScore);
        return (
          // Filing trays (Ablagekörbe): a recessed tray with a label edge, slips inside.
          <section
            key={column}
            aria-labelledby={`col-${column}`}
            className="flex min-h-44 flex-col rounded-md border border-rule bg-sheet-2 p-2 shadow-[inset_0_2px_4px_rgba(31,42,68,0.06)]"
          >
            <h3 id={`col-${column}`} className="flex items-baseline justify-between border-b border-rule px-1.5 pb-2 pt-1 font-display text-[16px] font-semibold">
              {t.status[column]}
              <span className="tabular text-pencil">{cards.length}</span>
            </h3>
            <ul className="mt-2 flex flex-col gap-2">
              {cards.map((row) => (
                <BoardCard key={row.stored.vacancyId} row={row} status={column} onMove={onMove} />
              ))}
            </ul>
            {cards.length === 0 ? <p className="px-1.5 py-4 text-[13px] text-pencil">{t.board.emptyColumn}</p> : null}
          </section>
        );
      })}
    </div>
  );
}

const BoardCard = memo(function BoardCard({ row, status, onMove }: { row: ScoredAnalysis; status: AnalysisStatus; onMove: Move }) {
  const { t } = useI18n();
  const { stored, analysis, delta } = row;
  return (
    <li className="rounded-[4px] border border-rule bg-sheet p-3 shadow-[0_1px_0_rgba(31,42,68,0.06)]">
      <div className="flex items-start justify-between gap-2">
        <ScorePill score={analysis.matchScore} delta={delta} />
        <Stamp tone={RECOMMENDATION_TONE[analysis.recommendation]} size="sm" rotate={-4}>
          {t.verdict[analysis.recommendation]}
        </Stamp>
      </div>
      <Link href={`/analyses/${stored.vacancyId}`} className="mt-2 block font-display text-[16px] font-semibold leading-snug hover:text-action hover:underline">
        {stored.requirements.title}
      </Link>
      <p className="text-[13px] text-pencil">{stored.requirements.company}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {NEXT[status].map(({ action, to, primary }) => (
          <button
            key={action}
            type="button"
            onClick={() => onMove(stored.vacancyId, to)}
            className={cn(
              "rounded-[3px] px-2 py-1 font-display text-[14px] font-semibold transition-colors",
              primary ? "bg-action text-action-ink hover:brightness-110" : "text-pencil underline-offset-2 hover:text-ink hover:underline",
            )}
          >
            {t.board.actions[action]}
          </button>
        ))}
      </div>
    </li>
  );
});
