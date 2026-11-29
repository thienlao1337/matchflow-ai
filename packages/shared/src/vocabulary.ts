import type { AnalysisStatus, Recommendation } from "./schemas";

/** Domain words both clients show. App-specific UI copy lives in each app's dictionary. */
export const LOCALES = ["en", "de"] as const;
export type Locale = (typeof LOCALES)[number];

export function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "de";
}

export const VERDICT_LABEL: Record<Locale, Record<Recommendation, string>> = {
  en: { apply: "Apply", consider: "Consider", skip: "Skip" },
  de: { apply: "Bewerben", consider: "Prüfen", skip: "Überspringen" },
};

export const STATUS_LABEL: Record<Locale, Record<AnalysisStatus, string>> = {
  en: { to_review: "To review", shortlisted: "Shortlisted", applied: "Applied", skipped: "Skipped" },
  de: { to_review: "Zu prüfen", shortlisted: "Vorgemerkt", applied: "Beworben", skipped: "Aussortiert" },
};
