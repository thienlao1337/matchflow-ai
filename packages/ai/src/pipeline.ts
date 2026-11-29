import {
  HIGH_MATCH_THRESHOLD,
  type AnalysisResult,
  type CandidateProfile,
  type MatchAnalysis,
  type VacancyInput,
  type VacancyRequirements,
} from "@matchflow/shared";
import type { Analyzer } from "./analyzer";
import { scoreMatch } from "./scoring";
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
 * Builds the webhook payload in one place for both the pipeline and the agent.
 * Returns false without a configured URL; never throws (see sendHighMatchWebhook).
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
  return sendHighMatchWebhook(
    {
      event: "match.high",
      profileId: match.profile.id,
      vacancyTitle: match.requirements.title,
      company: match.requirements.company,
      matchScore: match.analysis.matchScore,
      ...(match.sourceUrl ? { sourceUrl: match.sourceUrl } : {}),
      sentAt: (deps.now?.() ?? new Date()).toISOString(),
    },
    { url: deps.webhookUrl, ...(deps.fetch ? { fetch: deps.fetch } : {}) },
  );
}

/**
 * Code-orchestrated workflow: extract → score → (letter) → (webhook).
 * This is the default path for the REST API: predictable cost and latency.
 * See agent.ts for the model-driven tool-calling variant.
 */
export async function runMatchPipeline(
  deps: PipelineDeps,
  input: VacancyInput,
): Promise<AnalysisResult> {
  const [profile, requirements] = await Promise.all([
    deps.loadProfile(input.profileId),
    deps.analyzer.extract(input.text),
  ]);
  if (!profile) throw new ProfileNotFoundError(input.profileId);

  const analysis = scoreMatch(profile, requirements);
  const coverLetter =
    analysis.recommendation === "skip"
      ? null
      : await deps.analyzer.writeLetter(profile, requirements, analysis);

  const webhookSent =
    analysis.matchScore >= HIGH_MATCH_THRESHOLD
      ? await notifyHighMatch(deps, { profile, requirements, analysis, sourceUrl: input.sourceUrl })
      : false;

  return { requirements, analysis, coverLetter, webhookSent };
}
