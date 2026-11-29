import type { CandidateProfile, VacancyRequirements } from "@matchflow/shared";
import { MockLanguageModelV4 } from "ai/test";

export const profile: CandidateProfile = {
  id: "7c1f0c7e-3b0a-4a6e-9a51-6d1b8f0f2a11",
  fullName: "Alex Muster",
  headline: "Full-Stack TypeScript Developer",
  location: "Berlin",
  seniority: "mid",
  yearsOfExperience: 4,
  skills: [
    { name: "TypeScript", level: 5 },
    { name: "React", level: 5 },
    { name: "React Native", level: 4 },
    { name: "Node.js", level: 4 },
    { name: "PostgreSQL", level: 3 },
    { name: "Docker", level: 1 },
  ],
  languages: [
    { code: "de", level: "B2" },
    { code: "en", level: "C1" },
  ],
  remotePreference: "hybrid",
  about: "Baut seit vier Jahren Web- und Mobile-Apps mit React und Expo.",
};

export const requirements: VacancyRequirements = {
  title: "Mobile Developer (m/w/d)",
  company: "Beispiel GmbH",
  location: "Berlin",
  remotePolicy: "hybrid",
  seniority: "mid",
  mustHaveSkills: ["TypeScript", "React Native", "React.js"],
  niceToHaveSkills: ["Expo", "PostgreSQL"],
  languages: [{ code: "de", level: "B2" }],
  salary: { min: 55000, max: 70000, currency: "EUR" },
  salaryEstimate: "55–70k EUR brutto/Jahr",
  redFlags: [],
  summary: "Mobile-Entwicklung mit React Native. Hybrides Arbeiten in Berlin.",
};

const usage = {
  inputTokens: { total: 10, noCache: 10, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 10, text: 10, reasoning: 0 },
};

type Step =
  | { text: string }
  | { toolCalls: Array<{ name: string; input?: unknown }> };

/** A mock model that replays the given steps, one per doGenerate call. */
export function scriptedModel(steps: Step[]): MockLanguageModelV4 {
  let i = 0;
  return new MockLanguageModelV4({
    doGenerate: async () => {
      const step = steps[Math.min(i++, steps.length - 1)];
      if (!step) throw new Error("scriptedModel: no steps");
      if ("text" in step) {
        return {
          content: [{ type: "text", text: step.text }],
          finishReason: { unified: "stop", raw: "end_turn" },
          usage,
          warnings: [],
        };
      }
      return {
        content: step.toolCalls.map((c, n) => ({
          type: "tool-call" as const,
          toolCallId: `call_${i}_${n}`,
          toolName: c.name,
          input: JSON.stringify(c.input ?? {}),
        })),
        finishReason: { unified: "tool-calls", raw: "tool_use" },
        usage,
        warnings: [],
      };
    },
  });
}
