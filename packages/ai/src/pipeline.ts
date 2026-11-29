import {
  HIGH_MATCH_THRESHOLD,
  buildHighMatchPayload,
  scoreMatch,
  uniqueSkills,
  type AnalysisResult,
  type CandidateProfile,
  type MatchAnalysis,
  type PipelineStep,
  type PipelineTrace,
  type VacancyInput,
  type VacancyRequirements,
} from "@matchflow/shared";
import type { Analyzer } from "./analyzer";
import { sendHighMatchWebhook, type FetchLike } from "./webhook";

export interface PipelineDeps {
  analyzer: Analyzer;
  loadProfile: (id: string) => Promise<CandidateProfile | null>;
  webhookUrl?: string;
  fetch?: FetchLike;
  now?: () => Date;
}

export class ProfileNotFoundError extends Error {
  constructor(id: string) {
    super(`Candidate profile ${id} not found`);
    this.name = "ProfileNotFoundError";
  }
}

export type NotifyDeps = Pick<PipelineDeps, "webhookUrl" | "fetch" | "now">;

/**
 * Sends the high-match webhook. Returns false without a configured URL;
 * never throws (see sendHighMatchWebhook).
 */
export async function notifyHighMatch(
  deps: NotifyDeps,
  match: {
    profile: CandidateProfile;
    requirements: VacancyRequirements;
    analysis: MatchAnalysis;
    sourceUrl: string | undefined;
  },
): Promise<boolean> {
  if (!deps.webhookUrl) return false;
  return sendHighMatchWebhook(buildHighMatchPayload({ ...match, sentAt: deps.now?.() ?? new Date() }), {
    url: deps.webhookUrl,
    ...(deps.fetch ? { fetch: deps.fetch } : {}),
  });
}

export interface PipelineRun {
  result: AnalysisResult;
  /** Real wall-clock time per step, shown in the "New analysis" trace. */
  trace: PipelineTrace;
}

/** Records how long each pipeline step takes. */
function createTracer() {
  const trace: PipelineTrace = [];
  return {
    trace,
    async step<T>(step: PipelineStep, run: () => Promise<T> | T): Promise<T> {
      const started = performance.now();
      const value = await run();
      trace.push({ step, ms: Math.round((performance.now() - started) * 10) / 10, skipped: false });
      return value;
    },
    skip(step: PipelineStep) {
      trace.push({ step, ms: 0, skipped: true });
    },
  };
}

/**
 * Code-orchestrated workflow: extract → red-flag check → score → (letter + webhook).
 * This is the default path for the REST API: predictable cost and latency.
 * See agent.ts for the model-driven tool-calling variant.
 */
export async function runMatchPipeline(deps: PipelineDeps, input: VacancyInput): Promise<PipelineRun> {
  const tracer = createTracer();
  const [profile, extracted] = await tracer.step("extract", () =>
    Promise.all([deps.loadProfile(input.profileId), deps.analyzer.extract(input.text)]),
  );
  if (!profile) throw new ProfileNotFoundError(input.profileId);

  // Deduplicated flags feed the penalty; kept as its own step so the trace shows it.
  const requirements = await tracer.step("redFlags", () => ({
    ...extracted,
    redFlags: uniqueSkills(extracted.redFlags),
  }));
  const analysis = await tracer.step("score", () => scoreMatch(profile, requirements));

  if (analysis.recommendation === "skip") {
    tracer.skip("letter");
    return { result: { requirements, analysis, coverLetter: null, webhookSent: false }, trace: tracer.trace };
  }

  const { coverLetter, webhookSent } = await tracer.step("letter", async () => ({
    coverLetter: await deps.analyzer.writeLetter(profile, requirements, analysis, "sie"),
    webhookSent:
      analysis.matchScore >= HIGH_MATCH_THRESHOLD
        ? await notifyHighMatch(deps, { profile, requirements, analysis, sourceUrl: input.sourceUrl })
        : false,
  }));
  return { result: { requirements, analysis, coverLetter, webhookSent }, trace: tracer.trace };
}
