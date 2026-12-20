"use client";

import { VACANCY_PRESETS, type PresetId } from "@matchflow/shared";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useI18n } from "@/lib/i18n/provider";
import { Button, buttonClass } from "../ui/button";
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
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div>
        <form onSubmit={onSubmit} className="space-y-6">
          <div>
            <p className="mb-2 font-display text-[16px] font-medium">{t.form.presets}</p>
            <div className="flex flex-wrap gap-2">
              {PRESET_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setText(VACANCY_PRESETS[id].text);
                    setSourceUrl(VACANCY_PRESETS[id].sourceUrl);
                  }}
                  className="rounded-lg border border-pencil/50 px-3 py-1.5 text-[15px] font-medium transition-colors hover:bg-action-soft hover:text-ink"
                >
                  {t.form.presetLabels[id]}
                </button>
              ))}
            </div>
          </div>
          <label className="block">
            <span className="font-display text-[16px] font-medium">{t.form.text}</span>
            {/* Ruled paper: pitch = line-height (28px), offset = padding-top, so text sits on the lines. */}
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={13}
              required
              placeholder={t.form.placeholder}
              className="mt-2 w-full resize-y rounded-xl border border-pencil/50 bg-sheet bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_27px,var(--rule)_27px,var(--rule)_28px)] bg-local bg-[position:0_8px] px-4 pt-[8px] pb-0 font-serif text-[16px] leading-[28px] outline-none focus:border-action"
            />
            <span className="tabular text-[13px] text-pencil">{t.form.count(text.length)}</span>
          </label>
          <label className="block">
            <span className="font-display text-[16px] font-medium">{t.form.url}</span>
            <input
              type="url"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://"
              className="mt-1 w-full border-0 border-b border-ink/40 bg-transparent px-0 py-1.5 outline-none focus:border-action"
            />
          </label>
          {phase.kind === "error" ? (
            <p role="alert" className="border-l-2 border-pen pl-3 text-pen">
              {phase.message}
            </p>
          ) : null}
          <Button type="submit" disabled={busy || text.length < 50}>
            {busy ? t.form.submitting : t.form.submit}
          </Button>
        </form>
      </div>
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
