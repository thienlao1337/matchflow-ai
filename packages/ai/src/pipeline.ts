import {
  HIGH_MATCH_THRESHOLD,
  type AnalysisResult,
  type CandidateProfile,
  type VacancyInput,
} from "@matchflow/shared";
import type { LanguageModel } from "ai";
import { generateCoverLetter } from "./cover-letter";
import { extractRequirements } from "./extract";
import { scoreMatch } from "./scoring";
import { sendHighMatchWebhook, type FetchLike } from "./webhook";

export interface PipelineDeps {
  model: LanguageModel;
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
    extractRequirements(deps.model, input.text),
  ]);
  if (!profile) throw new ProfileNotFoundError(input.profileId);

  const analysis = scoreMatch(profile, requirements);
  const coverLetter =
    analysis.recommendation === "skip"
      ? null
      : await generateCoverLetter(deps.model, profile, requirements, analysis);

  let webhookSent = false;
  if (deps.webhookUrl && analysis.matchScore >= HIGH_MATCH_THRESHOLD) {
    webhookSent = await sendHighMatchWebhook(
      {
        event: "match.high",
        profileId: profile.id,
        vacancyTitle: requirements.title,
        company: requirements.company,
        matchScore: analysis.matchScore,
        ...(input.sourceUrl ? { sourceUrl: input.sourceUrl } : {}),
        sentAt: (deps.now?.() ?? new Date()).toISOString(),
      },
      { url: deps.webhookUrl, ...(deps.fetch ? { fetch: deps.fetch } : {}) },
    );
  }

  return { requirements, analysis, coverLetter, webhookSent };
}
