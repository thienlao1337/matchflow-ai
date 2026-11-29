import { HIGH_MATCH_THRESHOLD, RECOMMENDATION_TONE } from "@matchflow/shared";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { LetterCard } from "@/components/analysis/letter-card";
import { RequirementsView } from "@/components/analysis/requirements-view";
import { ScoreFormula } from "@/components/analysis/score-formula";
import { WebhookPreview } from "@/components/analysis/webhook-preview";
import { ScoreRing } from "@/components/score-ring";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { formatDate } from "@/lib/i18n";
import { getServerI18n } from "@/lib/i18n/server";
import { getServices } from "@/lib/services";

export const dynamic = "force-dynamic";

export default async function AnalysisPage({ params }: { params: Promise<{ id: string }> }) {
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const [{ store }, { t, locale }] = await Promise.all([getServices(), getServerI18n()]);
  const stored = await store.getAnalysis(id.data);
  if (!stored) notFound();
  const profile = await store.getProfile(stored.profileId);
  const { requirements: req, analysis, coverLetter } = stored;

  return (
    <div className="space-y-6">
      <Link href="/" className="text-sm text-muted hover:text-text">
        ← {t.analysis.back}
      </Link>
      <Card>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <ScoreRing score={analysis.matchScore} label={t.analysis.match} />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={RECOMMENDATION_TONE[analysis.recommendation]}>{t.verdict[analysis.recommendation]}</Badge>
              <Badge>{t.status[stored.status]}</Badge>
              <Badge>{t.analysis.remote[req.remotePolicy]}</Badge>
              {stored.webhookSent ? <Badge tone="good">{t.analysis.webhookSent}</Badge> : null}
            </div>
            <h1 className="text-[25px] font-semibold leading-tight tracking-tight sm:text-[31px]">{req.title}</h1>
            <p className="text-sm text-muted">
              {req.company}, {req.location}
            </p>
            <p className="max-w-[68ch]">{req.summary}</p>
            <p className="text-xs text-muted">
              {t.analysis.analysed(formatDate(stored.createdAt, locale, "long"))}
              {stored.sourceUrl ? (
                <>
                  {" – "}
                  <a href={stored.sourceUrl} className="underline hover:text-text" target="_blank" rel="noreferrer">
                    {t.analysis.source}
                  </a>
                </>
              ) : null}
            </p>
          </div>
        </div>
        {profile ? <ScoreFormula profile={profile} requirements={req} /> : null}
      </Card>

      <RequirementsView requirements={req} analysis={analysis} />

      {analysis.matchScore >= HIGH_MATCH_THRESHOLD ? <WebhookPreview stored={stored} /> : null}

      {coverLetter ? (
        <LetterCard vacancyId={stored.vacancyId} initial={coverLetter} />
      ) : (
        <Card>
          <CardHeader title={t.letter.title} />
          <p className="text-sm text-muted">{t.letter.skipped}</p>
        </Card>
      )}
    </div>
  );
}
