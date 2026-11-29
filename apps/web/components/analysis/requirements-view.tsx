"use client";

import { normalizeSkill, type MatchAnalysis, type VacancyRequirements } from "@matchflow/shared";
import { useState } from "react";
import { useI18n } from "@/lib/i18n/provider";
import { SkillChips } from "../skill-chips";
import { Card, CardHeader } from "../ui/card";
import { Segmented } from "../ui/segmented";
import { useToast } from "../ui/toast";
import { JsonBlock } from "./json-block";

export function RequirementsView({ requirements: req, analysis }: { requirements: VacancyRequirements; analysis: MatchAnalysis }) {
  const { t } = useI18n();
  const toast = useToast();
  const [mode, setMode] = useState<"formatted" | "raw">("formatted");
  const matchedNice = new Set(analysis.matchedNiceToHave.map(normalizeSkill));
  const otherNice = req.niceToHaveSkills.filter((s) => !matchedNice.has(normalizeSkill(s)));

  return (
    <Card>
      <CardHeader
        title={t.extracted.title}
        aside={
          <Segmented
            label={t.extracted.title}
            options={[
              { value: "formatted", label: t.extracted.formatted },
              { value: "raw", label: t.extracted.raw },
            ]}
            value={mode}
            onChange={setMode}
          />
        }
      />
      {mode === "raw" ? (
        <div className="space-y-3">
          <p className="text-sm text-muted">{t.extracted.rawHint}</p>
          <JsonBlock value={req} label={t.extracted.raw} />
          <button
            type="button"
            className="text-sm font-medium text-accent hover:underline"
            onClick={async () => {
              await navigator.clipboard.writeText(JSON.stringify(req, null, 2));
              toast(t.extracted.copied);
            }}
          >
            {t.extracted.copy}
          </button>
        </div>
      ) : (
        <dl className="grid gap-x-8 gap-y-6 md:grid-cols-2">
          <Item title={t.analysis.mustHave} hint={`${analysis.matchedSkills.length}/${req.mustHaveSkills.length}`}>
            <div className="space-y-2">
              <SkillChips skills={analysis.matchedSkills} kind="matched" empty={t.analysis.noneMatched} />
              <SkillChips skills={analysis.missingSkills} kind="missing" empty="" />
            </div>
          </Item>
          <Item title={t.analysis.niceToHave} hint={`${analysis.matchedNiceToHave.length}/${req.niceToHaveSkills.length}`}>
            {req.niceToHaveSkills.length ? (
              <div className="space-y-2">
                <SkillChips skills={analysis.matchedNiceToHave} kind="matched" empty="" />
                <SkillChips skills={otherNice} kind="nice" empty="" />
              </div>
            ) : (
              <p className="text-sm text-muted">{t.analysis.noneListed}</p>
            )}
          </Item>
          <Item title={t.analysis.salary}>
            <p>{analysis.salaryEstimate}</p>
            <p className="mt-1 text-sm text-muted">
              {t.analysis.languages}:{" "}
              {req.languages.length ? req.languages.map((l) => `${l.code.toUpperCase()} ${l.level}`).join(", ") : t.analysis.notSpecified}
            </p>
          </Item>
          <Item title={t.analysis.redFlags}>
            {analysis.redFlags.length ? (
              <ul className="space-y-1 text-sm text-bad">
                {analysis.redFlags.map((f) => (
                  <li key={f} className="flex gap-2">
                    <span aria-hidden>!</span>
                    {f}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">{t.analysis.noRedFlags}</p>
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
      <dt className="mb-2 flex items-baseline justify-between text-sm font-medium">
        {title}
        {hint ? <span className="tabular text-xs font-normal text-muted">{hint}</span> : null}
      </dt>
      <dd>{children}</dd>
    </div>
  );
}
