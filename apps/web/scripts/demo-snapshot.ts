/**
 * Writes the demo analyses the mobile app falls back to when the API is
 * unreachable (Expo Go without a running server, offline screenshots).
 * Run: pnpm --filter @matchflow/web demo:snapshot
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createOfflineAnalyzer, runMatchPipeline } from "@matchflow/ai";
import { DEMO_PROFILE, DEMO_VACANCIES, type StoredAnalysis } from "@matchflow/shared";

const analyzer = createOfflineAnalyzer();
const createdAt = "2026-11-29T09:00:00.000Z";
const out: StoredAnalysis[] = [];

for (const [i, vacancy] of DEMO_VACANCIES.entries()) {
  const result = await runMatchPipeline(
    { analyzer, loadProfile: async () => DEMO_PROFILE },
    { profileId: DEMO_PROFILE.id, ...vacancy },
  );
  out.push({
    ...result,
    vacancyId: `00000000-0000-4000-8000-00000000010${i}`,
    profileId: DEMO_PROFILE.id,
    sourceUrl: vacancy.sourceUrl,
    createdAt,
  });
}

const target = fileURLToPath(new URL("../../mobile/src/data/demo-snapshot.json", import.meta.url));
writeFileSync(target, `${JSON.stringify(out, null, 2)}\n`);
console.log(`Wrote ${out.length} analyses to ${target}`);
