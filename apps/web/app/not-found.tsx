import Link from "next/link";
import { getServerI18n } from "@/lib/i18n/server";

export default async function NotFound() {
  const { t } = await getServerI18n();
  return (
    <main className="mx-auto max-w-6xl px-4 py-24 text-center">
      <h1 className="text-[25px] font-semibold">{t.notFound.title}</h1>
      <Link href="/" className="mt-4 inline-block text-action underline">
        {t.notFound.back}
      </Link>
    </main>
  );
}
