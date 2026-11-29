import "./din5008.css";
import { LetterStyleSchema, type CoverLetter } from "@matchflow/shared";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { getLetter } from "@/lib/letters";
import { getServerI18n } from "@/lib/i18n/server";
import { getServices } from "@/lib/services";
import { PrintButton, PrintOnLoad } from "./print-controls";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Anschreiben" };

const Query = z.object({ style: LetterStyleSchema.catch("sie"), print: z.literal("1").optional().catch(undefined) });

/** Splits "…\n\nMit freundlichen Grüßen\nName" into paragraphs, closing and signature name. */
function splitLetter(letter: CoverLetter) {
  const lines = letter.body.trim().split("\n");
  const name = lines.pop() ?? "";
  const closing = lines.pop() ?? "";
  const paragraphs = lines.join("\n").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return { paragraphs, closing, name };
}

const dateDe = new Intl.DateTimeFormat("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });

export default async function LetterPrintPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const query = Query.parse(await searchParams);
  const [{ store }, { t }] = await Promise.all([getServices(), getServerI18n()]);
  const stored = await store.getAnalysis(id.data);
  const profile = stored ? await store.getProfile(stored.profileId) : null;
  if (!stored || !profile) notFound();
  const result = await getLetter(stored, query.style);
  if (!result.ok) notFound();

  const { paragraphs, closing, name } = splitLetter(result.letter);
  const req = stored.requirements;
  const company = req.company === "unknown" ? "" : req.company;
  const city = req.location === "unknown" ? "" : req.location;

  return (
    <>
      <PrintOnLoad enabled={query.print === "1"} />
      <div className="din-toolbar mx-auto flex max-w-[210mm] items-center justify-between px-1 pt-6 font-sans text-sm">
        <Link href={`/analyses/${stored.vacancyId}`} className="text-[#555] hover:text-black">
          ← {t.analysis.back}
        </Link>
        <PrintButton label={t.letter.exportPdf} />
      </div>
      <article className="din-sheet" lang="de">
        <header className="din-letterhead">
          <strong>{profile.fullName}</strong>
          {profile.headline}
          <br />
          {profile.location}
        </header>

        <div className="din-address">
          <div className="din-return">
            <span>
              {profile.fullName}, {profile.location}
            </span>
          </div>
          <address className="not-italic">
            {company ? <div>{company}</div> : null}
            <div>Personalabteilung</div>
            {city ? <div>{city}</div> : null}
          </address>
        </div>

        <dl className="din-info">
          <dt>Datum</dt>
          <dd>{dateDe.format(new Date())}</dd>
          {stored.sourceUrl ? (
            <>
              <dt>Ihre Anzeige</dt>
              <dd className="break-all">{new URL(stored.sourceUrl).host}</dd>
            </>
          ) : null}
        </dl>

        <p className="din-subject">{result.letter.subject}</p>
        <div className="din-body">
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <div className="din-signature">
          <div>{closing}</div>
          <div className="name">{name}</div>
        </div>

        <span className="din-mark" style={{ top: "105mm" }} aria-hidden />
        <span className="din-mark" style={{ top: "148.5mm", width: "7mm" }} aria-hidden />
        <span className="din-mark" style={{ top: "210mm" }} aria-hidden />
      </article>
    </>
  );
}
