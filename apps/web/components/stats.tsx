import { HIGH_MATCH_THRESHOLD, normalizeSkill, type AnalysisListItem } from "@matchflow/shared";
import { Card } from "./ui/card";

/** Most frequent missing must-have across all analysed vacancies — what to learn next. */
export function topSkillGap(items: AnalysisListItem[]): { skill: string; count: number } | null {
  const counts = new Map<string, { skill: string; count: number }>();
  for (const item of items) {
    for (const skill of item.missingSkills) {
      const key = normalizeSkill(skill);
      const entry = counts.get(key) ?? { skill, count: 0 };
      entry.count += 1;
      counts.set(key, entry);
    }
  }
  let best: { skill: string; count: number } | null = null;
  for (const entry of counts.values()) if (!best || entry.count > best.count) best = entry;
  return best;
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <Card className="p-4">
      <div className="text-xs font-medium uppercase tracking-wide text-muted">{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums">{value}</div>
      <div className="text-xs text-muted">{hint}</div>
    </Card>
  );
}

export function Stats({ items }: { items: AnalysisListItem[] }) {
  const avg = items.length ? Math.round(items.reduce((s, i) => s + i.matchScore, 0) / items.length) : 0;
  const strong = items.filter((i) => i.matchScore >= HIGH_MATCH_THRESHOLD).length;
  const gap = topSkillGap(items);
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Stat label="Analysed" value={String(items.length)} hint="vacancies" />
      <Stat label="Avg. match" value={items.length ? `${avg}` : "—"} hint="out of 100" />
      <Stat label="Strong matches" value={String(strong)} hint={`score ≥ ${HIGH_MATCH_THRESHOLD}`} />
      <Stat label="Top skill gap" value={gap?.skill ?? "—"} hint={gap ? `missing in ${gap.count}` : "none"} />
    </div>
  );
}
