"use client";

import { useI18n } from "@/lib/i18n/provider";

/** The first few missing must-haves, marked like a proofreader would, then "+n more". */
export function MissingSkills({ skills, limit = 3 }: { skills: readonly string[]; limit?: number }) {
  const { t } = useI18n();
  if (skills.length === 0) return <span className="text-pencil">–</span>;
  return (
    <span className="text-pencil">
      <span className="mark-missing text-ink">{skills.slice(0, limit).join(", ")}</span>
      {skills.length > limit ? ` ${t.table.more(skills.length - limit)}` : ""}
    </span>
  );
}
