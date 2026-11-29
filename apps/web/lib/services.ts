import {
  createLlmAnalyzer,
  createOfflineAnalyzer,
  getDefaultModel,
  runMatchPipeline,
  type Analyzer,
} from "@matchflow/ai";
import { createDb, createRepository } from "@matchflow/db";
import { createMemoryStore } from "@matchflow/db/memory";
import {
  DEMO_PROFILE,
  DEMO_VACANCIES,
  type AnalysisStore,
  type StoredAnalysis,
  type VacancyInput,
} from "@matchflow/shared";
import { readEnv, type Env } from "./env";

export interface Services {
  store: AnalysisStore;
  analyzer: Analyzer;
  storage: "postgres" | "memory";
  webhookUrl: string | undefined;
}

async function seedMemoryStore(store: AnalysisStore, analyzer: Analyzer): Promise<void> {
  for (const vacancy of DEMO_VACANCIES) {
    const input: VacancyInput = { profileId: DEMO_PROFILE.id, ...vacancy };
    const result = await runMatchPipeline(
      { analyzer, loadProfile: (id) => store.getProfile(id) },
      input,
    );
    await store.saveAnalysis(input, result);
  }
}

export async function createServices(env: Env): Promise<Services> {
  const analyzer = env.ANTHROPIC_API_KEY ? createLlmAnalyzer(getDefaultModel()) : createOfflineAnalyzer();
  if (env.DATABASE_URL) {
    return {
      store: createRepository(createDb(env.DATABASE_URL)),
      analyzer,
      storage: "postgres",
      webhookUrl: env.MATCH_WEBHOOK_URL,
    };
  }
  const store = createMemoryStore({ profiles: [DEMO_PROFILE] });
  // Seed with the offline analyzer: fast, free and deterministic.
  await seedMemoryStore(store, createOfflineAnalyzer());
  return { store, analyzer, storage: "memory", webhookUrl: env.MATCH_WEBHOOK_URL };
}

// One instance per server process; survives Next.js dev hot reloads.
const globalForServices = globalThis as typeof globalThis & {
  __matchflowServices?: Promise<Services>;
};

export function getServices(): Promise<Services> {
  globalForServices.__matchflowServices ??= createServices(readEnv());
  return globalForServices.__matchflowServices;
}

/** Use case shared by the REST API and the server action. */
export async function analyzeAndStore(input: VacancyInput): Promise<StoredAnalysis> {
  const { store, analyzer, webhookUrl } = await getServices();
  const result = await runMatchPipeline(
    { analyzer, loadProfile: (id) => store.getProfile(id), ...(webhookUrl ? { webhookUrl } : {}) },
    input,
  );
  return store.saveAnalysis(input, result);
}

/** Profile shown in the dashboard: explicit id, else the first stored profile. */
export async function resolveProfileId(requested?: string): Promise<string | null> {
  const { store } = await getServices();
  if (requested && (await store.getProfile(requested))) return requested;
  const [first] = await store.listProfiles();
  return first?.id ?? null;
}
