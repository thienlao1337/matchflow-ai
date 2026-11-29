import { anthropic } from "@ai-sdk/anthropic";
import type { LanguageModel } from "ai";

export const DEFAULT_MODEL_ID = "claude-opus-5-5";

/** Model used by the pipeline. Override with MATCHFLOW_MODEL (e.g. claude-sonnet-5-5). */
export function getDefaultModel(): LanguageModel {
  return anthropic(process.env.MATCHFLOW_MODEL ?? DEFAULT_MODEL_ID);
}
