import { HIGH_MATCH_THRESHOLD, RECOMMENDATION_TONE } from "@matchflow/shared";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { z } from "zod";
import { LetterCard } from "@/components/analysis/letter-card";
import { RequirementsView } from "@/components/analysis/requirements-view";
import { ScoreFormula } from "@/components/analysis/score-formula";
import { WebhookPreview } from "@/components/analysis/webhook-preview";
import { ScoreFigure } from "@/components/score-figure";
import { Card, CardHeader } from "@/components/ui/card";
import { Stamp } from "@/components/ui/stamp";
import { formatDate } from "@/lib/i18n";
import { getServerI18n } from "@/lib/i18n/server";
import { getServices } from "@/lib/services";

export const dynamic = "force-dynamic";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-[13px] text-pencil">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  );
}

export default async function AnalysisPage({ params }: { params: Promise<{ id: string }> }) {
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const [{ store }, { t, locale }] = await Promise.all([getServices(), getServerI18n()]);
  const stored = await store.getAnalysis(id.data);
  if (!stored) notFound();
  const profile = await store.getProfile(stored.profileId);
  const { requirements: req, analysis, coverLetter } = stored;

  return (
    <div className="space-y-10">
      <Link href="/" className="text-[15px] text-pencil hover:text-ink">
        ← {t.analysis.back}
      </Link>

      <header className="grid gap-8 md:grid-cols-[minmax(0,1fr)_280px] md:items-start">
        <div className="min-w-0 space-y-5">
          <h1 className="font-display text-[31px] font-semibold leading-[1.1] tracking-tight sm:text-[39px]">{req.title}</h1>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
            <Field label={t.analysis.company}>{req.company}</Field>
            <Field label={t.analysis.location}>{req.location}</Field>
            <Field label={t.analysis.mode}>{t.analysis.remote[req.remotePolicy]}</Field>
            <Field label={t.analysis.status}>{t.status[stored.status]}</Field>
          </dl>
          <p className="max-w-[62ch] font-serif text-[18px] leading-relaxed">{req.summary}</p>
          <p className="text-[13px] text-pencil">
            {t.analysis.analysed(formatDate(stored.createdAt, locale, "long"))}
            {stored.sourceUrl ? (
              <>
                {", "}
                <a href={stored.sourceUrl} className="underline underline-offset-2 hover:text-ink" target="_blank" rel="noreferrer">
                  {t.analysis.source}
                </a>
              </>
            ) : null}
            {stored.webhookSent ? `, ${t.analysis.webhookSent}` : null}
          </p>
        </div>
        <div className="relative">
          <ScoreFigure score={analysis.matchScore} label={t.analysis.match} />
          <Stamp
            tone={RECOMMENDATION_TONE[analysis.recommendation]}
            size="lg"
            rotate={-7}
            land
            className="absolute right-0 top-2 bg-sheet/60"
          >
            {t.verdict[analysis.recommendation]}
          </Stamp>
        </div>
      </header>

      {profile ? <ScoreFormula profile={profile} requirements={req} /> : null}

      <RequirementsView stored={stored} />

      {analysis.matchScore >= HIGH_MATCH_THRESHOLD ? <WebhookPreview stored={stored} /> : null}

      {coverLetter ? (
        <LetterCard vacancyId={stored.vacancyId} initial={coverLetter} />
      ) : (
        <Card>
          <CardHeader title={t.letter.title} />
          <p className="text-pencil">{t.letter.skipped}</p>
        </Card>
      )}
    </div>
  );
}
