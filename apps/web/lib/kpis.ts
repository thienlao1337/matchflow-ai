import { HIGH_MATCH_THRESHOLD, normalizeSkill, type AnalysisStatus } from "@matchflow/shared";

export interface KpiInput {
  matchScore: number;
  status: AnalysisStatus;
  missingSkills: string[];
}

export interface Kpis {
  active: number;
  skipped: number;
  avgMatch: number | null;
  strong: number;
  applied: number;
  shortlisted: number;
  topGap: { skill: string; count: number } | null;
}

/** Most frequent missing must-have across vacancies — what to learn next. Aliases count once. */
export function topSkillGap(items: ReadonlyArray<{ missingSkills: string[] }>): Kpis["topGap"] {
  const counts = new Map<string, { skill: string; count: number }>();
  for (const item of items) {
    for (const skill of item.missingSkills) {
      const key = normalizeSkill(skill);
      const entry = counts.get(key) ?? { skill, count: 0 };
      entry.count += 1;
      counts.set(key, entry);
    }
  }
  let best: Kpis["topGap"] = null;
  for (const entry of counts.values()) if (!best || entry.count > best.count) best = entry;
  return best;
}

/** Dashboard metrics. Skipped vacancies leave the pipeline and stop counting towards averages and gaps. */
export function computeKpis(items: readonly KpiInput[]): Kpis {
  const active = items.filter((i) => i.status !== "skipped");
  return {
    active: active.length,
    skipped: items.length - active.length,
    avgMatch: active.length ? Math.round(active.reduce((s, i) => s + i.matchScore, 0) / active.length) : null,
    strong: active.filter((i) => i.matchScore >= HIGH_MATCH_THRESHOLD).length,
    applied: items.filter((i) => i.status === "applied").length,
    shortlisted: items.filter((i) => i.status === "shortlisted").length,
    topGap: topSkillGap(active),
  };
}
