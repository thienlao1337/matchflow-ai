import { STATUS_LABEL, VERDICT_LABEL, type Locale } from "@matchflow/shared";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

const en = {
  toReview: (n: number) => (n === 1 ? "1 vacancy to review" : `${n} vacancies to review`),
  offline: "Offline demo data, API unreachable",
  youHave: "You have",
  missing: "Missing",
  cardHint: "Tap for details. Swipe right to shortlist, left to skip.",
  skip: "Skip vacancy",
  shortlist: "Shortlist vacancy",
  caughtUp: "All caught up",
  caughtUpHint: "You reviewed every analysed vacancy.",
  reviewSkipped: "Review skipped again",
  shortlistEmpty: "Swipe right on a vacancy to shortlist it.",
  breakdown: "Skill breakdown",
  letter: "Anschreiben",
  match: "/ 100 match",
  mustHave: "Must-have, you have",
  mustMissing: "Must-have, missing",
  niceHave: "Nice to have, you have",
  niceOther: "Nice to have, other",
  salary: "Salary",
  previewLetter: "Preview Anschreiben",
  noLetter: "No letter: the match is too weak.",
  subject: "Subject",
  copy: "Copy to clipboard",
  copied: "Copied",
  classic: "Classic · Sie",
  modern: "Modern · du",
  offlineStyle: "Offline demo has only the classic version.",
  errorTitle: "Something went wrong",
  retry: "Try again",
  moveFailed: "Couldn't save the status. It was reset.",
};

type MobileMessages = typeof en;

const de: MobileMessages = {
  toReview: (n) => (n === 1 ? "1 Stelle zu prüfen" : `${n} Stellen zu prüfen`),
  offline: "Offline-Demodaten, API nicht erreichbar",
  youHave: "Vorhanden",
  missing: "Fehlt",
  cardHint: "Tippen für Details. Nach rechts wischen zum Vormerken, nach links zum Aussortieren.",
  skip: "Stelle aussortieren",
  shortlist: "Stelle vormerken",
  caughtUp: "Alles geprüft",
  caughtUpHint: "Du hast jede analysierte Stelle angesehen.",
  reviewSkipped: "Aussortierte erneut prüfen",
  shortlistEmpty: "Wische eine Stelle nach rechts, um sie vorzumerken.",
  breakdown: "Fähigkeiten im Detail",
  letter: "Anschreiben",
  match: "/ 100 Match",
  mustHave: "Muss-Kriterien, vorhanden",
  mustMissing: "Muss-Kriterien, fehlend",
  niceHave: "Wünschenswert, vorhanden",
  niceOther: "Wünschenswert, weitere",
  salary: "Gehalt",
  previewLetter: "Anschreiben ansehen",
  noLetter: "Kein Anschreiben: Die Übereinstimmung ist zu gering.",
  subject: "Betreff",
  copy: "In die Zwischenablage",
  copied: "Kopiert",
  classic: "Klassisch · Sie",
  modern: "Modern · Du",
  offlineStyle: "Die Offline-Demo enthält nur die klassische Fassung.",
  errorTitle: "Etwas ist schiefgelaufen",
  retry: "Erneut versuchen",
  moveFailed: "Status konnte nicht gespeichert werden und wurde zurückgesetzt.",
};

function deviceLocale(): Locale {
  try {
    return Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase().startsWith("de") ? "de" : "en";
  } catch {
    return "en";
  }
}

const I18nContext = createContext<{
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: MobileMessages & { verdict: (typeof VERDICT_LABEL)[Locale]; status: (typeof STATUS_LABEL)[Locale] };
} | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(deviceLocale);
  const value = useMemo(
    () => ({
      locale,
      setLocale,
      t: { ...(locale === "de" ? de : en), verdict: VERDICT_LABEL[locale], status: STATUS_LABEL[locale] },
    }),
    [locale],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
