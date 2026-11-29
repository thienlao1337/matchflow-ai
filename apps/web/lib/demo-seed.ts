import { createOfflineAnalyzer, runMatchPipeline } from "@matchflow/ai";
import { DEMO_PROFILE, DEMO_VACANCIES, type AnalysisResult, type VacancyInput } from "@matchflow/shared";

/**
 * The single source of demo analyses: seeds the web's in-memory store and is
 * written to the mobile app's offline snapshot, so both start from the same set.
 */
export async function buildDemoAnalyses(): Promise<Array<{ input: VacancyInput; result: AnalysisResult }>> {
  const analyzer = createOfflineAnalyzer();
  const out: Array<{ input: VacancyInput; result: AnalysisResult }> = [];
  for (const vacancy of DEMO_VACANCIES) {
    const input: VacancyInput = { profileId: DEMO_PROFILE.id, ...vacancy };
    const { result } = await runMatchPipeline({ analyzer, loadProfile: async () => DEMO_PROFILE }, input);
    out.push({ input, result });
  }
  return out;
}
