"use client";

import { explainScore, type CandidateProfile, type VacancyRequirements } from "@matchflow/shared";
import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/lib/i18n/provider";

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

/** Step-by-step maths behind the score, re-computed from the extracted facts. */
export function ScoreFormula({ profile, requirements }: { profile: CandidateProfile; requirements: VacancyRequirements }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const b = explainScore(profile, requirements);

  return (
    <div className="border-t border-rule pt-5">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 font-display text-[16px] font-semibold text-action hover:underline"
      >
        <svg viewBox="0 0 12 12" className={cn("size-3 transition-transform", open && "rotate-90")} aria-hidden>
          <path d="M4 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        {open ? t.formula.close : t.formula.open}
      </button>
      {open ? (
        <div id={panelId} className="mt-3 max-w-xl">
          <table className="w-full text-[15px]">
            <tbody className="divide-y divide-rule">
              {b.components.map((c) => (
                <tr key={c.key}>
                  <th scope="row" className="py-2 pr-3 text-left font-medium">
                    {t.formula.components[c.key]}
                  </th>
                  <td className="py-2 pr-3 text-pencil">
                    {c.key === "seniority"
                      ? t.formula.seniorityRatio(fmt(c.credit))
                      : c.total === 0
                        ? t.formula.noneRequired
                        : t.formula.ratio(fmt(c.credit), c.total)}{" "}
                    × {c.weight}
                  </td>
                  <td className="tabular py-2 text-right">
                    {fmt(c.points)}
                    <span className="text-pencil"> / {c.weight}</span>
                  </td>
                </tr>
              ))}
              <tr>
                <th scope="row" className="py-2 pr-3 text-left font-medium">
                  {t.analysis.redFlags}
                </th>
                <td className="py-2 pr-3 text-pencil">{b.redFlags.count ? t.formula.redFlags(b.redFlags.count) : "–"}</td>
                <td className={cn("tabular py-2 text-right", b.redFlags.points < 0 && "text-bad")}>
                  {b.redFlags.points === 0 ? "0" : `−${Math.abs(b.redFlags.points)}`}
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-ink">
                <th scope="row" colSpan={2} className="py-2 text-left font-semibold">
                  {t.formula.total}
                </th>
                <td className="tabular py-2 text-right font-semibold">
                  {b.total}
                  <span className="font-normal text-pencil"> / 100</span>
                </td>
              </tr>
            </tfoot>
          </table>
          <p className="mt-2 text-[13px] text-pencil">{t.formula.note}</p>
        </div>
      ) : null}
    </div>
  );
}
