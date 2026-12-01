"use client";

import { normalizeSkill, type StoredAnalysis } from "@matchflow/shared";
import { useMemo, useState } from "react";
import { annotate, type Mark } from "@/lib/annotate";
import { useI18n } from "@/lib/i18n/provider";
import { SkillMarks } from "../skill-marks";
import { Card, CardHeader } from "../ui/card";
import { Segmented } from "../ui/segmented";
import { useToast } from "../ui/toast";
import { JsonBlock } from "./json-block";

type Mode = "annotated" | "extracted" | "raw";
const MARK_CLASS: Record<Mark, string> = { have: "mark-have", missing: "mark-missing", nice: "mark-nice" };

/** The posting itself, marked up the way you would with a highlighter and a red pen. */
export function RequirementsView({ stored }: { stored: StoredAnalysis }) {
  const { t } = useI18n();
  const toast = useToast();
  const [mode, setMode] = useState<Mode>("annotated");
  const { requirements: req, analysis } = stored;

  const otherNice = useMemo(() => {
    const matched = new Set(analysis.matchedNiceToHave.map(normalizeSkill));
    return req.niceToHaveSkills.filter((s) => !matched.has(normalizeSkill(s)));
  }, [analysis.matchedNiceToHave, req.niceToHaveSkills]);

  const segments = useMemo(
    () =>
      annotate(stored.vacancyText, {
        have: [...analysis.matchedSkills, ...analysis.matchedNiceToHave],
        missing: analysis.missingSkills,
        nice: otherNice,
      }),
    [stored.vacancyText, analysis, otherNice],
  );

  return (
    <Card>
      <CardHeader
        title={t.extracted.title}
        aside={
          <Segmented
            label={t.extracted.title}
            options={[
              { value: "annotated", label: t.extracted.annotated },
              { value: "extracted", label: t.extracted.formatted },
              { value: "raw", label: t.extracted.raw },
            ]}
            value={mode}
            onChange={setMode}
          />
        }
      />

      {mode === "annotated" ? (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_240px]">
          <div>
            <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-[14px] text-pencil" aria-label={t.extracted.legend}>
              <li><span className="mark-have">Aa</span> {t.extracted.legendHave}</li>
              <li><span className="mark-missing text-ink">Aa</span> {t.extracted.legendMissing}</li>
              <li><span className="mark-nice text-ink">Aa</span> {t.extracted.legendNice}</li>
            </ul>
            <p className="max-w-[68ch] whitespace-pre-line font-serif text-[17px] leading-[1.7]">
              {segments.map((s, i) =>
                s.mark ? (
                  <mark key={i} className={`bg-transparent text-inherit ${MARK_CLASS[s.mark]}`}>
                    {s.text}
                  </mark>
                ) : (
                  <span key={i}>{s.text}</span>
                ),
              )}
            </p>
          </div>
          <aside className="border-l-2 border-pen/40 pl-4">
            <h3 className="mb-2 font-display text-[16px] font-semibold text-pen">{t.extracted.notes}</h3>
            {analysis.redFlags.length ? (
              <ul className="space-y-2 font-serif text-[16px] italic text-pen">
                {analysis.redFlags.map((f) => (
                  <li key={f}>! {f}</li>
                ))}
              </ul>
            ) : (
              <p className="text-[15px] text-pencil">{t.extracted.noNotes}</p>
            )}
            <dl className="mt-6 space-y-3 text-[15px]">
              <div>
                <dt className="text-[13px] text-pencil">{t.analysis.salary}</dt>
                <dd>{analysis.salaryEstimate}</dd>
              </div>
              <div>
                <dt className="text-[13px] text-pencil">{t.analysis.languages}</dt>
                <dd>{req.languages.length ? req.languages.map((l) => `${l.code.toUpperCase()} ${l.level}`).join(", ") : t.analysis.notSpecified}</dd>
              </div>
            </dl>
          </aside>
        </div>
      ) : mode === "raw" ? (
        <div className="space-y-3">
          <p className="text-[15px] text-pencil">{t.extracted.rawHint}</p>
          <JsonBlock value={req} label={t.extracted.raw} />
          <button
            type="button"
            className="font-display font-semibold text-action hover:underline"
            onClick={async () => {
              await navigator.clipboard.writeText(JSON.stringify(req, null, 2));
              toast(t.extracted.copied);
            }}
          >
            {t.extracted.copy}
          </button>
        </div>
      ) : (
        <dl className="grid gap-x-10 gap-y-7 md:grid-cols-2">
          <Item title={t.analysis.mustHave} hint={`${analysis.matchedSkills.length}/${req.mustHaveSkills.length}`}>
            <SkillMarks skills={analysis.matchedSkills} kind="have" empty={t.analysis.noneMatched} />
            <SkillMarks skills={analysis.missingSkills} kind="missing" className="mt-2" />
          </Item>
          <Item title={t.analysis.niceToHave} hint={`${analysis.matchedNiceToHave.length}/${req.niceToHaveSkills.length}`}>
            {req.niceToHaveSkills.length ? (
              <>
                <SkillMarks skills={analysis.matchedNiceToHave} kind="have" />
                <SkillMarks skills={otherNice} kind="nice" className="mt-2" />
              </>
            ) : (
              <p className="text-pencil">{t.analysis.noneListed}</p>
            )}
          </Item>
          <Item title={t.analysis.salary}>
            <p>{analysis.salaryEstimate}</p>
          </Item>
          <Item title={t.analysis.redFlags}>
            {analysis.redFlags.length ? (
              <ul className="space-y-1 text-pen">
                {analysis.redFlags.map((f) => (
                  <li key={f}>! {f}</li>
                ))}
              </ul>
            ) : (
              <p className="text-pencil">{t.analysis.noRedFlags}</p>
            )}
          </Item>
        </dl>
      )}
    </Card>
  );
}

function Item({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="mb-2 flex items-baseline justify-between border-b border-rule pb-1 font-display text-[16px] font-semibold">
        {title}
        {hint ? <span className="tabular font-normal text-pencil">{hint}</span> : null}
      </dt>
      <dd>{children}</dd>
    </div>
  );
}
