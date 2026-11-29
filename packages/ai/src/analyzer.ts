import type {
  CandidateProfile,
  CoverLetter,
  LetterStyle,
  MatchAnalysis,
  VacancyRequirements,
} from "@matchflow/shared";
import type { LanguageModel } from "ai";
import { generateCoverLetter } from "./cover-letter";
import { extractRequirements } from "./extract";

/**
 * The two language-dependent steps of the pipeline. Swapping the implementation
 * lets the same pipeline run against Claude or fully offline (demo mode).
 */
export interface Analyzer {
  readonly mode: "llm" | "offline";
  extract(vacancyText: string): Promise<VacancyRequirements>;
  writeLetter(
    profile: CandidateProfile,
    vacancy: VacancyRequirements,
    analysis: MatchAnalysis,
    style?: LetterStyle,
  ): Promise<CoverLetter>;
}

export function createLlmAnalyzer(model: LanguageModel): Analyzer {
  return {
    mode: "llm",
    extract: (text) => extractRequirements(model, text),
    writeLetter: (profile, vacancy, analysis, style) =>
      generateCoverLetter(model, profile, vacancy, analysis, style),
  };
}
