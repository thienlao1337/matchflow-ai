"use client";

import type { PipelineStep } from "@matchflow/shared";
import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n/provider";
import { Stamp } from "../ui/stamp";

export type StepState =
  | { kind: "waiting" }
  | { kind: "running" }
  | { kind: "done"; ms: number }
  | { kind: "skipped" };

export const PIPELINE_STEPS: readonly PipelineStep[] = ["extract", "redFlags", "score", "letter"];

/**
 * A Laufzettel: the slip that travels through the office and collects a stamp
 * per station. Numbered, because the steps really are a sequence.
 */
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
    <section aria-label={t.trace.title} aria-live="polite" className="rounded-md border border-rule bg-sheet-2 p-5">
      <h2 className="mb-3 font-display text-[20px] font-semibold">{t.trace.title}</h2>
      <ol className="divide-y divide-dashed divide-rule border-y border-rule">
        {PIPELINE_STEPS.map((step, i) => {
          const s = states[step];
          const label = step === "extract" && offline ? t.trace.offlineExtract : t.trace.steps[step];
          return (
            <li key={step} className="grid min-h-16 grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-3 py-2.5">
              <span className="font-display text-[20px] font-semibold text-pencil">{i + 1}</span>
              <span className={cn("leading-tight", s.kind === "waiting" ? "text-pencil" : "font-medium")}>
                {label}
                {s.kind === "running" ? (
                  <span className="mt-0.5 block text-[13px] text-action">
                    <span className="mr-1.5 inline-block size-2 animate-pulse rounded-full bg-action align-middle" aria-hidden />
                    {t.trace.running}
                  </span>
                ) : s.kind === "skipped" ? (
                  <span className="block text-[13px] text-pencil">{t.trace.skippedHint}</span>
                ) : null}
              </span>
              <span className="text-right">
                {s.kind === "done" ? (
                  <Stamp tone="good" size="sm" rotate={-6 + i * 3} className="stamp-land">
                    {`${t.trace.done} ${t.trace.ms(s.ms)}`}
                  </Stamp>
                ) : s.kind === "skipped" ? (
                  <Stamp tone="ink" size="sm" rotate={4} className="opacity-50">
                    {t.trace.skipped}
                  </Stamp>
                ) : null}
              </span>
            </li>
          );
        })}
      </ol>
      {totalMs !== null ? <p className="tabular mt-3 font-display text-[16px] font-semibold">{t.trace.total(totalMs)}</p> : null}
    </section>
  );
}
