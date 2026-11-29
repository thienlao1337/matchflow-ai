import { HIGH_MATCH_THRESHOLD, LOW_MATCH_THRESHOLD, type Recommendation } from "@matchflow/shared";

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

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" });

export function formatDate(iso: string): string {
  return dateFormat.format(new Date(iso));
}
