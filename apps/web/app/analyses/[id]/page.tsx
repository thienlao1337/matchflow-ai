import { normalizeSkill } from "@matchflow/shared";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { CopyButton } from "@/components/copy-button";
import { ScoreRing } from "@/components/score-ring";
import { SkillChips } from "@/components/skill-chips";
import { Badge } from "@/components/ui/badge";
import { Card, CardTitle } from "@/components/ui/card";
import { RECOMMENDATION_LABEL, RECOMMENDATION_TONE, formatDate } from "@/lib/format";
import { getServices } from "@/lib/services";

export const dynamic = "force-dynamic";

export default async function AnalysisPage({ params }: { params: Promise<{ id: string }> }) {
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const { store } = await getServices();
  const stored = await store.getAnalysis(id.data);
  if (!stored) notFound();
  const { requirements: req, analysis, coverLetter } = stored;
  const matchedNice = new Set(analysis.matchedNiceToHave.map(normalizeSkill));
  const otherNice = req.niceToHaveSkills.filter((s) => !matchedNice.has(normalizeSkill(s)));

  return (
    <div className="space-y-6">
      <Link href="/" className="text-sm text-muted hover:text-text">
        ← Dashboard
      </Link>
      <Card className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <ScoreRing score={analysis.matchScore} />
        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={RECOMMENDATION_TONE[analysis.recommendation]}>
              {RECOMMENDATION_LABEL[analysis.recommendation]}
            </Badge>
            <Badge>{req.seniority}</Badge>
            <Badge>{req.remotePolicy}</Badge>
            {stored.webhookSent ? <Badge tone="good">Webhook sent</Badge> : null}
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">{req.title}</h1>
          <p className="text-sm text-muted">
            {req.company} · {req.location} · analysed {formatDate(stored.createdAt)}
            {stored.sourceUrl ? (
              <>
                {" · "}
                <a href={stored.sourceUrl} className="underline hover:text-text" target="_blank" rel="noreferrer">
                  source
                </a>
              </>
            ) : null}
          </p>
          <p className="text-sm">{req.summary}</p>
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardTitle hint={`${analysis.matchedSkills.length}/${req.mustHaveSkills.length}`}>Must-have skills</CardTitle>
          <div className="space-y-3">
            <SkillChips skills={analysis.matchedSkills} kind="matched" empty="No must-haves matched." />
            <SkillChips skills={analysis.missingSkills} kind="missing" empty="Nothing missing." />
          </div>
        </Card>
        <Card>
          <CardTitle hint={`${analysis.matchedNiceToHave.length}/${req.niceToHaveSkills.length}`}>Nice to have</CardTitle>
          <div className="space-y-3">
            <SkillChips skills={analysis.matchedNiceToHave} kind="matched" empty="None of them matched." />
            <SkillChips skills={otherNice} kind="nice" empty="" />
          </div>
        </Card>
        <Card>
          <CardTitle>Salary</CardTitle>
          <p className="text-lg font-medium">{analysis.salaryEstimate}</p>
          <p className="mt-2 text-sm text-muted">
            Languages: {req.languages.length ? req.languages.map((l) => `${l.code.toUpperCase()} ${l.level}`).join(", ") : "not specified"}
          </p>
        </Card>
        <Card>
          <CardTitle hint={analysis.redFlags.length ? `−${Math.min(analysis.redFlags.length * 5, 15)} pts` : undefined}>
            Red flags
          </CardTitle>
          {analysis.redFlags.length ? (
            <ul className="list-inside list-disc space-y-1 text-sm text-bad">
              {analysis.redFlags.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">None detected.</p>
          )}
        </Card>
      </div>

      <Card>
        <div className="mb-3 flex items-center justify-between gap-2">
          <CardTitle>Anschreiben (DE)</CardTitle>
          {coverLetter ? <CopyButton text={`${coverLetter.subject}\n\n${coverLetter.body}`} /> : null}
        </div>
        {coverLetter ? (
          <article className="space-y-3">
            <p className="font-medium">Betreff: {coverLetter.subject}</p>
            <p className="whitespace-pre-line text-sm leading-relaxed">{coverLetter.body}</p>
          </article>
        ) : (
          <p className="text-sm text-muted">Skipped — the match is too weak to be worth a letter.</p>
        )}
      </Card>
    </div>
  );
}
