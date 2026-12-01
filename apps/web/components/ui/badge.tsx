import type { Tone } from "@matchflow/shared";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const TONES: Record<Tone | "neutral", string> = {
  good: "bg-good-soft text-good",
  warn: "bg-warn-soft text-warn",
  bad: "bg-bad-soft text-bad",
  neutral: "border border-rule text-pencil",
};

/** Plain facts (work mode, status). Verdicts use <Stamp>. */
export function Badge({ tone = "neutral", children }: { tone?: Tone | "neutral"; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center rounded-sm px-2 py-0.5 text-[13px] font-medium", TONES[tone])}>
      {children}
    </span>
  );
}
