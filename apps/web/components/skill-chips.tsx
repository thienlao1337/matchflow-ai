import { cn } from "@/lib/cn";

type Kind = "matched" | "missing" | "nice";

const STYLE: Record<Kind, string> = {
  matched: "border-good/30 bg-good-bg text-good",
  missing: "border-bad/30 bg-bad-bg text-bad",
  nice: "border-border bg-surface-muted text-muted",
};

const ICON: Record<Kind, string> = { matched: "✓", missing: "✕", nice: "+" };

export function SkillChips({ skills, kind, empty }: { skills: string[]; kind: Kind; empty: string }) {
  if (skills.length === 0) return empty ? <p className="text-sm text-muted">{empty}</p> : null;
  return (
    <ul className="flex flex-wrap gap-2">
      {skills.map((skill) => (
        <li key={skill} className={cn("rounded-lg border px-2.5 py-1 text-sm", STYLE[kind])}>
          <span aria-hidden className="mr-1.5 font-semibold">
            {ICON[kind]}
          </span>
          {skill}
        </li>
      ))}
    </ul>
  );
}
