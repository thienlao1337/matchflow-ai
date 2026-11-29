"use client";

import { ApiErrorSchema, CreatedAnalysisResponseSchema, type PipelineStep, type PipelineTrace } from "@matchflow/shared";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n/provider";
import { PIPELINE_STEPS, type StepState } from "./pipeline-trace";

type Phase =
  | { kind: "idle" }
  | { kind: "running" }
  | { kind: "done"; trace: PipelineTrace; vacancyId: string }
  | { kind: "error"; message: string };

const REVEAL_MS = 220;

/** Submits the analysis and reveals the server's real per-step timings one by one. */
export function useAnalysisRun() {
  const { t } = useI18n();
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [revealed, setRevealed] = useState(0);

  useEffect(() => {
    if (phase.kind !== "done" || revealed >= PIPELINE_STEPS.length) return;
    const timer = setTimeout(() => setRevealed((n) => n + 1), REVEAL_MS);
    return () => clearTimeout(timer);
  }, [phase, revealed]);

  async function run(body: { profileId: string; text: string; sourceUrl?: string }) {
    setPhase({ kind: "running" });
    setRevealed(0);
    try {
      const res = await fetch("/api/analyses", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const json: unknown = await res.json();
      if (!res.ok) {
        const err = ApiErrorSchema.safeParse(json);
        const issue = err.success ? err.data.error.issues?.[0]?.message : undefined;
        setPhase({ kind: "error", message: issue ?? (err.success ? err.data.error.message : t.form.failed) });
        return;
      }
      const { data, trace } = CreatedAnalysisResponseSchema.parse(json);
      setPhase({ kind: "done", trace, vacancyId: data.vacancyId });
    } catch {
      setPhase({ kind: "error", message: t.form.network });
    }
  }

  const states = Object.fromEntries(
    PIPELINE_STEPS.map((step, i): [PipelineStep, StepState] => {
      if (phase.kind === "running") return [step, i === 0 ? { kind: "running" } : { kind: "waiting" }];
      if (phase.kind !== "done") return [step, { kind: "waiting" }];
      if (i > revealed) return [step, { kind: "waiting" }];
      if (i === revealed) return [step, { kind: "running" }];
      const entry = phase.trace.find((e) => e.step === step);
      return [step, !entry || entry.skipped ? { kind: "skipped" } : { kind: "done", ms: entry.ms }];
    }),
  ) as Record<PipelineStep, StepState>;

  const finished = phase.kind === "done" && revealed >= PIPELINE_STEPS.length;
  const totalMs = finished ? phase.trace.reduce((s, e) => s + e.ms, 0) : null;

  return { phase, states, finished, totalMs, run };
}
