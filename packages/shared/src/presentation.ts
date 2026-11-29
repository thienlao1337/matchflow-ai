import { HIGH_MATCH_THRESHOLD, LOW_MATCH_THRESHOLD } from "./constants";
import type { Recommendation } from "./schemas";

/** Display helpers shared by web and mobile so both clients colour scores identically. */
export type Tone = "good" | "warn" | "bad";

export function scoreTone(score: number): Tone {
  if (score >= HIGH_MATCH_THRESHOLD) return "good";
  if (score >= LOW_MATCH_THRESHOLD) return "warn";
  return "bad";
}

export const RECOMMENDATION_LABEL: Record<Recommendation, string> = {
  apply: "Apply",
  consider: "Consider",
  skip: "Skip",
};

export const RECOMMENDATION_TONE: Record<Recommendation, Tone> = {
  apply: "good",
  consider: "warn",
  skip: "bad",
};
