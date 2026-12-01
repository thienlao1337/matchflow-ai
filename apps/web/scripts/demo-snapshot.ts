/**
 * Writes the demo analyses the mobile app falls back to when the API is
 * unreachable. Generated from the same seed as the web's demo store.
 * Run: pnpm --filter @matchflow/web demo:snapshot
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { DEMO_PROFILE, type StoredAnalysis } from "@matchflow/shared";
import { buildDemoAnalyses } from "../lib/demo-seed";

export const SNAPSHOT_PATH = fileURLToPath(new URL("../../mobile/src/data/demo-snapshot.json", import.meta.url));

export async function buildSnapshot(): Promise<StoredAnalysis[]> {
  const seeded = await buildDemoAnalyses();
  return seeded.map(({ input, result }, i) => ({
    ...result,
    status: "to_review",
    vacancyText: input.text,
    vacancyId: `00000000-0000-4000-8000-00000000010${i}`,
    profileId: DEMO_PROFILE.id,
    sourceUrl: input.sourceUrl ?? null,
    createdAt: "2026-11-29T09:00:00.000Z",
  }));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const snapshot = await buildSnapshot();
  writeFileSync(SNAPSHOT_PATH, `${JSON.stringify(snapshot, null, 2)}\n`);
  console.log(`Wrote ${snapshot.length} analyses to ${SNAPSHOT_PATH}`);
}
