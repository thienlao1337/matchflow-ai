import { DEMO_PROFILE, type AnalysisStore } from "@matchflow/shared";
import { seedDemoAnalyses } from "./demo-seed";

/** The shared demo profile is the template for new workspaces and stays read-only. */
export function isDemoProfile(id: string): boolean {
  return id === DEMO_PROFILE.id;
}

/**
 * Makes sure the workspace's profile exists: on first use it becomes a copy of
 * the demo profile with the three demo analyses. Idempotent.
 */
export async function ensureWorkspace(store: AnalysisStore, id: string): Promise<void> {
  if (isDemoProfile(id)) return;
  const { id: _template, ...template } = DEMO_PROFILE;
  if (await store.createProfileIfMissing(id, template)) await seedDemoAnalyses(store, id);
}
