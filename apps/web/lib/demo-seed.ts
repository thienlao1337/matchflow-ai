import { createOfflineAnalyzer, runMatchPipeline } from "@matchflow/ai";
import {
  DEMO_PROFILE,
  DEMO_VACANCIES,
  type AnalysisResult,
  type AnalysisStore,
  type VacancyInput,
} from "@matchflow/shared";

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

/**
 * Saves the demo analyses unless the demo profile already has some, so it can
 * run on every cold start (memory) or every deploy (Postgres) without duplicates.
 * Returns how many analyses were written.
 */
export async function seedDemoAnalyses(store: AnalysisStore): Promise<number> {
  if ((await store.listAnalyses(DEMO_PROFILE.id, 1)).length > 0) return 0;
  const demo = await buildDemoAnalyses();
  for (const { input, result } of demo) await store.saveAnalysis(input, result);
  return demo.length;
}
