"use client";

import type { Locale } from "@matchflow/shared";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { getMessages, type Dictionary } from "./index";

const I18nContext = createContext<{ locale: Locale; t: Dictionary } | null>(null);

/** Only the locale crosses the server/client boundary; dictionaries contain functions. */
export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const value = useMemo(() => ({ locale, t: getMessages(locale) }), [locale]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
