import {
  PROVIDER_LABEL,
  createLlmAnalyzer,
  createModel,
  createOfflineAnalyzer,
  resolveModelConfig,
  runMatchPipeline,
  withFallback,
  type Analyzer,
} from "@matchflow/ai";
import { createDb, createRepository } from "@matchflow/db";
import { createMemoryStore } from "@matchflow/db/memory";
import {
  DEMO_PROFILE,
  type AnalysisStore,
  type PipelineTrace,
  type StoredAnalysis,
  type VacancyInput,
} from "@matchflow/shared";
import { buildDemoAnalyses } from "./demo-seed";
import { readEnv, type Env } from "./env";

export interface Services {
  store: AnalysisStore;
  analyzer: Analyzer;
  storage: "postgres" | "memory";
  webhookUrl: string | undefined;
}

async function seedMemoryStore(store: AnalysisStore): Promise<void> {
  for (const { input, result } of await buildDemoAnalyses()) await store.saveAnalysis(input, result);
}

export async function createServices(env: Env): Promise<Services> {
  // Gemini (free tier) or Claude, whichever key is set; rule-based demo analyzer otherwise.
  const model = resolveModelConfig(env);
  // If the model call fails (outage, retired model, quota), the rule-based analyzer answers instead.
  const analyzer = model
    ? withFallback(
        createLlmAnalyzer(createModel(model), `${PROVIDER_LABEL[model.provider]} (${model.modelId})`),
        createOfflineAnalyzer(),
        (step, error) => console.error(`[analyzer] ${step} failed, using rule-based fallback`, error),
      )
    : createOfflineAnalyzer();
  if (env.DATABASE_URL) {
    return {
      store: createRepository(createDb(env.DATABASE_URL)),
      analyzer,
      storage: "postgres",
      webhookUrl: env.MATCH_WEBHOOK_URL,
    };
  }
  const store = createMemoryStore({ profiles: [DEMO_PROFILE] });
  // Same seed as the mobile snapshot (lib/demo-seed.ts): fast, free and deterministic.
  await seedMemoryStore(store);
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

/** Use case behind POST /api/analyses: run the pipeline, persist, return the trace. */
export async function analyzeAndStore(input: VacancyInput): Promise<{ stored: StoredAnalysis; trace: PipelineTrace }> {
  const { store, analyzer, webhookUrl } = await getServices();
  const { result, trace } = await runMatchPipeline(
    { analyzer, loadProfile: (id) => store.getProfile(id), ...(webhookUrl ? { webhookUrl } : {}) },
    input,
  );
  return { stored: await store.saveAnalysis(input, result), trace };
}

/** Profile shown in the dashboard: explicit id, else the first stored profile. */
export async function resolveProfileId(requested?: string): Promise<string | null> {
  const { store } = await getServices();
  if (requested && (await store.getProfile(requested))) return requested;
  const [first] = await store.listProfiles();
  return first?.id ?? null;
}
