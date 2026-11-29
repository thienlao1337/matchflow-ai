import { VacancyRequirementsSchema, type VacancyRequirements } from "@matchflow/shared";
import { generateText, Output, type LanguageModel } from "ai";
import { EXTRACTION_SYSTEM_PROMPT } from "./prompts";

export async function extractRequirements(
  model: LanguageModel,
  vacancyText: string,
): Promise<VacancyRequirements> {
  const { output } = await generateText({
    model,
    system: EXTRACTION_SYSTEM_PROMPT,
    prompt: `Job posting:\n"""\n${vacancyText}\n"""`,
    output: Output.object({ schema: VacancyRequirementsSchema, name: "vacancy_requirements" }),
  });
  return output;
}
