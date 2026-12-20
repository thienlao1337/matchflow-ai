import type { ReactNode } from "react";
import { AppHeader } from "@/components/app-header";
import { ModeBanner } from "@/components/mode-banner";
import { ToastProvider } from "@/components/ui/toast";
import { I18nProvider } from "@/lib/i18n/provider";
import { getLocale, getTheme } from "@/lib/i18n/server";

/** The app is a folder: register tabs on top, one sheet of paper below. */
export default async function AppLayout({ children }: { children: ReactNode }) {
  const [locale, theme] = await Promise.all([getLocale(), getTheme()]);
  return (
    <I18nProvider locale={locale}>
      <ToastProvider>
        <div className="mx-auto max-w-6xl px-3 pb-10 sm:px-6">
          <AppHeader theme={theme} />
          <main className="relative rounded-b-3xl rounded-tr-3xl border border-rule bg-sheet shadow-sheet">
            <ModeBanner />
            <div className="px-4 py-6 sm:px-8 sm:py-8">{children}</div>
          </main>
        </div>
      </ToastProvider>
    </I18nProvider>
  );
}
