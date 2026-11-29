export { RECOMMENDATION_LABEL, RECOMMENDATION_TONE, scoreTone, type Tone } from "@matchflow/shared";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" });

export function formatDate(iso: string): string {
  return dateFormat.format(new Date(iso));
}
