import {
  CoverLetterSchema,
  type CandidateProfile,
  type CoverLetter,
  type LetterStyle,
  type MatchAnalysis,
  type VacancyRequirements,
} from "@matchflow/shared";
import { generateText, Output, type LanguageModel } from "ai";
import { COVER_LETTER_SYSTEM_PROMPT, LETTER_STYLE_PROMPT } from "./prompts";

export async function generateCoverLetter(
  model: LanguageModel,
  profile: CandidateProfile,
  vacancy: VacancyRequirements,
  analysis: MatchAnalysis,
  style: LetterStyle = "sie",
): Promise<CoverLetter> {
  const facts = {
    kandidat: {
      name: profile.fullName,
      headline: profile.headline,
      erfahrungJahre: profile.yearsOfExperience,
      skills: profile.skills.map((s) => s.name),
      ueberMich: profile.about,
    },
    stelle: { titel: vacancy.title, firma: vacancy.company, ort: vacancy.location },
    passendeSkills: analysis.matchedSkills,
    fehlendeSkills: analysis.missingSkills,
  };
  const { output } = await generateText({
    model,
    system: `${COVER_LETTER_SYSTEM_PROMPT}\n${LETTER_STYLE_PROMPT[style]}`,
    prompt: `Fakten (JSON):\n${JSON.stringify(facts, null, 2)}`,
    output: Output.object({ schema: CoverLetterSchema, name: "cover_letter" }),
  });
  // The style is decided by the caller, not the model.
  return { ...output, style };
}
