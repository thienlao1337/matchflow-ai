"use client";

import type { CandidateProfile, StoredAnalysis } from "@matchflow/shared";
import Link from "next/link";
import { useEffect, useMemo, useReducer, useState } from "react";
import { useI18n } from "@/lib/i18n/provider";
import { computeKpis } from "@/lib/kpis";
import { NO_SIMULATION, applySimulation, rescore, simulationReducer, suggestedSkills } from "@/lib/simulation";
import { buttonClass } from "../ui/button";
import { Card, CardHeader } from "../ui/card";
import { Segmented } from "../ui/segmented";
import { AnalysesBoard } from "./analyses-board";
import { AnalysesTable } from "./analyses-table";
import { CandidateSimulator } from "./candidate-simulator";
import { KpiStrip } from "./kpi-strip";
import { useStatuses } from "./use-statuses";

type View = "table" | "board";
const VIEW_KEY = "mf-dashboard-view";

/** Per-viewer convenience only; the page works without storage. */
function useViewPreference(): [View, (v: View) => void] {
  const [view, setView] = useState<View>("table");
  useEffect(() => {
    try {
      const saved = localStorage.getItem(VIEW_KEY);
      if (saved === "table" || saved === "board") setView(saved);
    } catch {}
  }, []);
  const update = (v: View) => {
    setView(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {}
  };
  return [view, update];
}

export function DashboardView({ profile, analyses }: { profile: CandidateProfile; analyses: StoredAnalysis[] }) {
  const { t } = useI18n();
  const [view, setView] = useViewPreference();
  const [sim, dispatch] = useReducer(simulationReducer, NO_SIMULATION);
  const { statuses, move } = useStatuses(analyses);

  const simulated = useMemo(() => applySimulation(profile, sim), [profile, sim]);
  const rows = useMemo(() => rescore(analyses, profile, simulated), [analyses, profile, simulated]);
  const suggestions = useMemo(() => suggestedSkills(analyses, profile), [analyses, profile]);
  const kpis = useMemo(
    () =>
      computeKpis(
        rows.map((r) => ({
          matchScore: r.analysis.matchScore,
          missingSkills: r.analysis.missingSkills,
          status: statuses.get(r.stored.vacancyId) ?? r.stored.status,
        })),
      ),
    [rows, statuses],
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[39px] font-semibold leading-none tracking-tight">{t.dashboard.title}</h1>
          <p className="mt-2 text-pencil">{t.dashboard.subtitle}</p>
        </div>
        <Link href="/analyses/new" className={buttonClass("primary")}>
          {t.dashboard.analyse}
        </Link>
      </div>
      <KpiStrip kpis={kpis} />
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Card className="min-w-0 border-t-0 pt-0">
          <CardHeader
            title={t.dashboard.analyses}
            aside={
              <Segmented
                label={t.dashboard.analyses}
                options={[
                  { value: "table", label: t.dashboard.table },
                  { value: "board", label: t.dashboard.board },
                ]}
                value={view}
                onChange={setView}
              />
            }
          />
          {view === "table" ? (
            <AnalysesTable rows={rows} statuses={statuses} />
          ) : (
            <AnalysesBoard rows={rows} statuses={statuses} onMove={move} />
          )}
        </Card>
        <CandidateSimulator profile={profile} suggestions={suggestions} sim={sim} dispatch={dispatch} />
      </div>
    </div>
  );
}
