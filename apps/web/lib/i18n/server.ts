import "server-only";
import { isLocale, type Locale } from "@matchflow/shared";
import { cookies, headers } from "next/headers";
import { LOCALE_COOKIE, THEME_COOKIE, getMessages, type Theme } from "./index";

/** Cookie first, then the browser's Accept-Language, then English. */
export async function getLocale(): Promise<Locale> {
  const cookie = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(cookie)) return cookie;
  const accept = (await headers()).get("accept-language") ?? "";
  return /^de\b/i.test(accept.trim()) ? "de" : "en";
}

/** Explicit choice only; without a cookie the CSS follows the OS setting. */
export async function getTheme(): Promise<Theme | null> {
  const value = (await cookies()).get(THEME_COOKIE)?.value;
  return value === "light" || value === "dark" ? value : null;
}

export async function getServerI18n() {
  const locale = await getLocale();
  return { locale, t: getMessages(locale) };
}
