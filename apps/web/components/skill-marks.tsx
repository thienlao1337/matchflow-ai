import { cn } from "@/lib/cn";

type Kind = "have" | "missing" | "nice";

const MARK: Record<Kind, string> = { have: "mark-have", missing: "mark-missing", nice: "mark-nice" };

/**
 * Skills as marks on paper: highlighter for what you have, red wavy pen for
 * missing must-haves, dotted pencil for nice-to-haves you don't have.
 */
export function SkillMarks({ skills, kind, empty, className }: { skills: string[]; kind: Kind; empty?: string; className?: string }) {
  if (skills.length === 0) return empty ? <p className="text-[15px] text-pencil">{empty}</p> : null;
  return (
    <ul className={cn("flex flex-wrap gap-x-3 gap-y-1.5 text-[16px]", className)}>
      {skills.map((skill) => (
        <li key={skill}>
          <span className={MARK[kind]}>{skill}</span>
        </li>
      ))}
    </ul>
  );
}
