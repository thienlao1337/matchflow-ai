import {
  HIGH_MATCH_THRESHOLD,
  VacancyRequirementsSchema,
  type AnalysisResult,
  type CoverLetter,
  type MatchAnalysis,
  type VacancyRequirements,
} from "@matchflow/shared";
import { generateText, stepCountIs, tool, type LanguageModel } from "ai";
import { z } from "zod";
import { generateCoverLetter } from "./cover-letter";
import { ProfileNotFoundError, type PipelineDeps } from "./pipeline";
import { EXTRACTION_SYSTEM_PROMPT } from "./prompts";
import { scoreMatch } from "./scoring";
import { sendHighMatchWebhook } from "./webhook";

const AGENT_SYSTEM_PROMPT = `You are MatchFlow, a job-application assistant.
Given a job posting and a candidate profile id, work through these tools:
1. get_candidate_profile – load the candidate.
2. save_requirements – record the facts you extracted from the posting.
3. score_match – compute the match (never estimate a score yourself).
4. If the recommendation is not "skip": draft_cover_letter.
5. If matchScore >= ${HIGH_MATCH_THRESHOLD}: notify_high_match.
Finish with a one-sentence summary for the user.

Extraction rules for save_requirements:
${EXTRACTION_SYSTEM_PROMPT}`;

export interface AgentRun extends AnalysisResult {
  summary: string;
  toolCalls: string[];
}

/**
 * Model-driven variant: the LLM decides the order of tool calls.
 * Tool results are captured in closure state so the caller gets typed data
 * regardless of what the model writes in its final message.
 */
export type AgentDeps = Omit<PipelineDeps, "analyzer"> & { model: LanguageModel };

export async function runMatchAgent(
  deps: AgentDeps,
  input: { profileId: string; text: string; sourceUrl?: string },
): Promise<AgentRun> {
  const state: {
    requirements?: VacancyRequirements;
    analysis?: MatchAnalysis;
    coverLetter?: CoverLetter;
    webhookSent: boolean;
  } = { webhookSent: false };

  const profile = await deps.loadProfile(input.profileId);
  if (!profile) throw new ProfileNotFoundError(input.profileId);

  const tools = {
    get_candidate_profile: tool({
      description: "Load the candidate profile (skills, languages, seniority).",
      inputSchema: z.object({}),
      execute: async () => profile,
    }),
    save_requirements: tool({
      description: "Record the structured requirements extracted from the job posting.",
      inputSchema: VacancyRequirementsSchema,
      execute: async (requirements) => {
        state.requirements = requirements;
        return { saved: true };
      },
    }),
    score_match: tool({
      description: "Deterministically score the candidate against the saved requirements.",
      inputSchema: z.object({}),
      execute: async () => {
        if (!state.requirements) return { error: "Call save_requirements first." };
        state.analysis = scoreMatch(profile, state.requirements);
        return state.analysis;
      },
    }),
    draft_cover_letter: tool({
      description: "Draft a German Anschreiben for this vacancy.",
      inputSchema: z.object({}),
      execute: async () => {
        if (!state.requirements || !state.analysis) return { error: "Call score_match first." };
        state.coverLetter = await generateCoverLetter(
          deps.model,
          profile,
          state.requirements,
          state.analysis,
        );
        return { subject: state.coverLetter.subject };
      },
    }),
    notify_high_match: tool({
      description: `Send a webhook notification. Only for matchScore >= ${HIGH_MATCH_THRESHOLD}.`,
      inputSchema: z.object({}),
      execute: async () => {
        const { requirements, analysis } = state;
        if (!requirements || !analysis) return { sent: false, reason: "not scored yet" };
        if (analysis.matchScore < HIGH_MATCH_THRESHOLD) return { sent: false, reason: "score too low" };
        if (!deps.webhookUrl) return { sent: false, reason: "no webhook configured" };
        state.webhookSent = await sendHighMatchWebhook(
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
        return { sent: state.webhookSent };
      },
    }),
  };

  const result = await generateText({
    model: deps.model,
    system: AGENT_SYSTEM_PROMPT,
    prompt: `Candidate profile id: ${input.profileId}\n\nJob posting:\n"""\n${input.text}\n"""`,
    tools,
    stopWhen: stepCountIs(8),
  });

  if (!state.requirements || !state.analysis) {
    throw new Error("Agent finished without extracting and scoring the vacancy");
  }

  return {
    requirements: state.requirements,
    analysis: state.analysis,
    coverLetter: state.coverLetter ?? null,
    webhookSent: state.webhookSent,
    summary: result.text,
    toolCalls: result.steps.flatMap((s) => s.toolCalls.map((c) => c.toolName)),
  };
}
