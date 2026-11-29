"use client";

import { ANALYSIS_STATUSES, RECOMMENDATION_TONE, type AnalysisStatus } from "@matchflow/shared";
import Link from "next/link";
import { memo } from "react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n/provider";
import type { ScoredAnalysis } from "@/lib/simulation";
import { Badge } from "../ui/badge";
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
          <section key={column} aria-labelledby={`col-${column}`} className="flex min-h-40 flex-col rounded-xl bg-surface-muted p-2">
            <h3 id={`col-${column}`} className="flex items-baseline justify-between px-2 pb-2 pt-1 text-sm font-medium">
              {t.status[column]}
              <span className="tabular text-xs text-muted">{cards.length}</span>
            </h3>
            <ul className="flex flex-col gap-2">
              {cards.map((row) => (
                <BoardCard key={row.stored.vacancyId} row={row} status={column} onMove={onMove} />
              ))}
            </ul>
            {cards.length === 0 ? <p className="px-2 py-4 text-xs text-muted">{t.board.emptyColumn}</p> : null}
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
    <li className="rounded-lg border border-border bg-surface p-3">
      {/* Score row first: titles get the full card width in narrow columns. */}
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <ScorePill score={analysis.matchScore} delta={delta} />
        <Badge tone={RECOMMENDATION_TONE[analysis.recommendation]}>{t.verdict[analysis.recommendation]}</Badge>
      </div>
      <Link href={`/analyses/${stored.vacancyId}`} className="mt-2 block text-sm font-medium leading-snug hover:text-accent">
        {stored.requirements.title}
      </Link>
      <p className="mt-0.5 text-xs text-muted">{stored.requirements.company}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {NEXT[status].map(({ action, to, primary }) => (
          <button
            key={action}
            type="button"
            onClick={() => onMove(stored.vacancyId, to)}
            className={cn(
              "rounded-md px-2 py-1 text-xs font-medium transition-colors",
              primary ? "bg-accent text-accent-fg hover:opacity-90" : "text-muted hover:bg-surface-muted hover:text-text",
            )}
          >
            {t.board.actions[action]}
          </button>
        ))}
      </div>
    </li>
  );
});
