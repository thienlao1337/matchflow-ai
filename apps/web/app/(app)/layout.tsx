import type { ReactNode } from "react";
import { AppHeader } from "@/components/app-header";
import { ModeBanner } from "@/components/mode-banner";
import { ToastProvider } from "@/components/ui/toast";
import { I18nProvider } from "@/lib/i18n/provider";
import { getLocale, getTheme } from "@/lib/i18n/server";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const [locale, theme] = await Promise.all([getLocale(), getTheme()]);
  return (
    <I18nProvider locale={locale}>
      <ToastProvider>
        <AppHeader theme={theme} />
        <ModeBanner />
        <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">{children}</main>
      </ToastProvider>
    </I18nProvider>
  );
}
