import type { AnalysisListItem } from "@matchflow/shared";
import Link from "next/link";
import { Badge } from "./ui/badge";
import { RECOMMENDATION_LABEL, RECOMMENDATION_TONE, formatDate, scoreTone } from "@/lib/format";

export function AnalysesTable({ items }: { items: AnalysisListItem[] }) {
  if (items.length === 0) {
    return <p className="py-8 text-center text-sm text-muted">No analyses yet. Paste your first vacancy.</p>;
  }
  return (
    <div className="-mx-5 overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-border text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="px-5 py-2 font-medium">Role</th>
            <th className="px-3 py-2 font-medium">Score</th>
            <th className="px-3 py-2 font-medium">Missing must-haves</th>
            <th className="px-3 py-2 font-medium">Verdict</th>
            <th className="px-5 py-2 text-right font-medium">Added</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {items.map((item) => (
            <tr key={item.vacancyId} className="transition hover:bg-surface-muted">
              <td className="px-5 py-3">
                <Link href={`/analyses/${item.vacancyId}`} className="font-medium hover:text-accent">
                  {item.title}
                </Link>
                <div className="text-xs text-muted">
                  {item.company} · {item.location}
                </div>
              </td>
              <td className="px-3 py-3">
                <Badge tone={scoreTone(item.matchScore)}>{item.matchScore}</Badge>
              </td>
              <td className="px-3 py-3 text-muted">
                {item.missingSkills.length === 0 ? "—" : item.missingSkills.slice(0, 3).join(", ")}
                {item.missingSkills.length > 3 ? ` +${item.missingSkills.length - 3}` : ""}
              </td>
              <td className="px-3 py-3">
                <Badge tone={RECOMMENDATION_TONE[item.recommendation]}>
                  {RECOMMENDATION_LABEL[item.recommendation]}
                </Badge>
              </td>
              <td className="px-5 py-3 text-right text-muted tabular-nums">{formatDate(item.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
