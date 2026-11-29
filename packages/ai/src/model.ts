import { anthropic } from "@ai-sdk/anthropic";
import { google } from "@ai-sdk/google";
import type { LanguageModel } from "ai";

export type AiProvider = "google" | "anthropic";

/**
 * Gemini 2.5 Flash-Lite has a free tier on the Gemini API (note: free-tier
 * prompts may be used by Google to improve its products). Claude is paid.
 */
export const DEFAULT_MODEL_IDS: Record<AiProvider, string> = {
  google: "gemini-2.5-flash-lite",
  anthropic: "claude-opus-5-5",
};

export const PROVIDER_LABEL: Record<AiProvider, string> = { google: "Gemini", anthropic: "Claude" };

export interface ModelConfig {
  provider: AiProvider;
  modelId: string;
}

type Env = Record<string, string | undefined>;

const has = (v: string | undefined) => typeof v === "string" && v.trim() !== "";

/**
 * Picks the provider from the keys that are set: AI_PROVIDER forces one;
 * otherwise Gemini (free tier) wins over Claude. Returns null without any key.
 */
export function resolveModelConfig(env: Env): ModelConfig | null {
  const keys: Record<AiProvider, boolean> = {
    google: has(env.GOOGLE_GENERATIVE_AI_API_KEY),
    anthropic: has(env.ANTHROPIC_API_KEY),
  };
  const forced = env.AI_PROVIDER === "google" || env.AI_PROVIDER === "anthropic" ? env.AI_PROVIDER : null;
  const provider = forced ? (keys[forced] ? forced : null) : keys.google ? "google" : keys.anthropic ? "anthropic" : null;
  if (!provider) return null;
  return { provider, modelId: has(env.MATCHFLOW_MODEL) ? (env.MATCHFLOW_MODEL as string) : DEFAULT_MODEL_IDS[provider] };
}

export function createModel({ provider, modelId }: ModelConfig): LanguageModel {
  return provider === "google" ? google(modelId) : anthropic(modelId);
}
