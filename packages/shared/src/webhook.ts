import type { CandidateProfile, HighMatchWebhookPayload, MatchAnalysis, VacancyRequirements } from "./schemas";

/** One payload builder for the pipeline, the agent and the webhook preview in the UI. */
export function buildHighMatchPayload(match: {
  profile: Pick<CandidateProfile, "id">;
  requirements: Pick<VacancyRequirements, "title" | "company">;
  analysis: Pick<MatchAnalysis, "matchScore">;
  sourceUrl: string | null | undefined;
  sentAt: Date;
}): HighMatchWebhookPayload {
  return {
    event: "match.high",
    profileId: match.profile.id,
    vacancyTitle: match.requirements.title,
    company: match.requirements.company,
    matchScore: match.analysis.matchScore,
    ...(match.sourceUrl ? { sourceUrl: match.sourceUrl } : {}),
    sentAt: match.sentAt.toISOString(),
  };
}
