"use client";

import type { PipelineStep } from "@matchflow/shared";
import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n/provider";

export type StepState =
  | { kind: "waiting" }
  | { kind: "running" }
  | { kind: "done"; ms: number }
  | { kind: "skipped" };

export const PIPELINE_STEPS: readonly PipelineStep[] = ["extract", "redFlags", "score", "letter"];

/** Numbered because the steps are a real sequence. */
export function PipelineTrace({
  states,
  offline,
  totalMs,
}: {
  states: Record<PipelineStep, StepState>;
  offline: boolean;
  totalMs: number | null;
}) {
  const { t } = useI18n();
  return (
    <section aria-label={t.trace.title} aria-live="polite" className="rounded-2xl border border-border bg-surface p-5">
      <h2 className="mb-4 text-[15px] font-semibold">{t.trace.title}</h2>
      <ol className="space-y-0">
        {PIPELINE_STEPS.map((step, i) => {
          const s = states[step];
          const label = step === "extract" && offline ? t.trace.offlineExtract : t.trace.steps[step];
          return (
            <li key={step} className="relative flex gap-3 pb-4 last:pb-0">
              {i < PIPELINE_STEPS.length - 1 ? (
                <span
                  aria-hidden
                  className={cn("absolute left-[11px] top-6 h-[calc(100%-20px)] w-px", s.kind === "done" ? "bg-good" : "bg-border")}
                />
              ) : null}
              <Marker index={i + 1} state={s} />
              <div className="flex min-w-0 flex-1 items-baseline justify-between gap-3 pt-0.5">
                <span className={cn("text-sm", s.kind === "waiting" ? "text-muted" : "font-medium")}>{label}</span>
                <span className="tabular shrink-0 text-xs text-muted">
                  {s.kind === "done"
                    ? t.trace.ms(s.ms)
                    : s.kind === "running"
                      ? t.trace.running
                      : s.kind === "skipped"
                        ? t.trace.skipped
                        : t.trace.waiting}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
      {totalMs !== null ? <p className="tabular mt-4 border-t border-border pt-3 text-sm font-medium">{t.trace.total(totalMs)}</p> : null}
    </section>
  );
}

function Marker({ index, state }: { index: number; state: StepState }) {
  return (
    <span
      className={cn(
        "relative z-10 grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold",
        state.kind === "done" && "bg-good text-white",
        state.kind === "running" && "bg-accent text-accent-fg",
        state.kind === "skipped" && "bg-surface-muted text-muted line-through",
        state.kind === "waiting" && "border border-border bg-surface text-muted",
      )}
    >
      {state.kind === "running" ? (
        <span className="size-2.5 animate-spin rounded-full border-2 border-accent-fg border-t-transparent" aria-hidden />
      ) : state.kind === "done" ? (
        <svg viewBox="0 0 12 12" className="size-3" aria-hidden>
          <path d="M2.5 6.5l2.2 2.2L9.5 3.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      ) : (
        index
      )}
    </span>
  );
}
