import { STATUS_LABEL, VERDICT_LABEL, type Locale } from "@matchflow/shared";
import { de } from "./de";
import { en, type Messages } from "./en";

export type { Messages };
export const LOCALE_COOKIE = "mf-locale";
export const THEME_COOKIE = "mf-theme";
export type Theme = "light" | "dark";

const MESSAGES: Record<Locale, Messages> = { en, de };

/** UI copy plus the domain vocabulary shared with the mobile app. */
export function getMessages(locale: Locale) {
  return { ...MESSAGES[locale], verdict: VERDICT_LABEL[locale], status: STATUS_LABEL[locale] };
}
export type Dictionary = ReturnType<typeof getMessages>;

const DATE_LOCALE: Record<Locale, string> = { en: "en-GB", de: "de-DE" };

export function formatDate(iso: string, locale: Locale, style: "short" | "long" = "short"): string {
  return new Intl.DateTimeFormat(DATE_LOCALE[locale], {
    day: style === "long" ? "numeric" : "2-digit",
    month: style === "long" ? "long" : "short",
    year: "numeric",
  }).format(new Date(iso));
}
