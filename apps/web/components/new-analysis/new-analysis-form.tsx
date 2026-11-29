"use client";

import { VACANCY_PRESETS, type PresetId } from "@matchflow/shared";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useI18n } from "@/lib/i18n/provider";
import { Button, buttonClass } from "../ui/button";
import { Card } from "../ui/card";
import { PipelineTrace } from "./pipeline-trace";
import { useAnalysisRun } from "./use-analysis-run";

const PRESET_IDS: readonly PresetId[] = ["ideal", "redFlags", "mismatch"];

export function NewAnalysisForm({ profileId, offline }: { profileId: string; offline: boolean }) {
  const { t } = useI18n();
  const [text, setText] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const { phase, states, finished, totalMs, run } = useAnalysisRun();
  const busy = phase.kind === "running" || (phase.kind === "done" && !finished);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void run({ profileId, text, ...(sourceUrl ? { sourceUrl } : {}) });
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <Card>
        <form onSubmit={onSubmit} className="space-y-5">
          <div>
            <p className="mb-2 text-sm font-medium">{t.form.presets}</p>
            <div className="flex flex-wrap gap-2">
              {PRESET_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setText(VACANCY_PRESETS[id].text);
                    setSourceUrl(VACANCY_PRESETS[id].sourceUrl);
                  }}
                  className="rounded-lg border border-border px-3 py-1.5 text-sm transition-colors hover:border-accent hover:text-accent"
                >
                  {t.form.presetLabels[id]}
                </button>
              ))}
            </div>
          </div>
          <label className="block">
            <span className="text-sm font-medium">{t.form.text}</span>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={13}
              required
              placeholder={t.form.placeholder}
              className="mt-1.5 w-full rounded-xl border border-border bg-surface p-3 text-sm leading-relaxed outline-none focus:border-accent"
            />
            <span className="tabular text-xs text-muted">{t.form.count(text.length)}</span>
          </label>
          <label className="block">
            <span className="text-sm font-medium">{t.form.url}</span>
            <input
              type="url"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://"
              className="mt-1.5 w-full rounded-xl border border-border bg-surface p-3 text-sm outline-none focus:border-accent"
            />
          </label>
          {phase.kind === "error" ? (
            <p role="alert" className="rounded-lg bg-bad-bg px-3 py-2 text-sm text-bad">
              {phase.message}
            </p>
          ) : null}
          <Button type="submit" disabled={busy || text.length < 50}>
            {busy ? t.form.submitting : t.form.submit}
          </Button>
        </form>
      </Card>
      <div className="space-y-3 lg:sticky lg:top-4">
        <PipelineTrace states={states} offline={offline} totalMs={totalMs} />
        {finished && phase.kind === "done" ? (
          <Link href={`/analyses/${phase.vacancyId}`} className={buttonClass("primary", "w-full")}>
            {t.form.open}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
