import { scoreTone } from "@matchflow/shared";
import { cn } from "@/lib/cn";
import { AnimatedNumber } from "../animated-number";

const TONE = { good: "bg-good-bg text-good", warn: "bg-warn-bg text-warn", bad: "bg-bad-bg text-bad" } as const;

/** Score with the what-if delta next to it (indigo = simulated change). */
export function ScorePill({ score, delta }: { score: number; delta: number }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn("inline-flex min-w-9 justify-center rounded-full px-2 py-0.5 text-sm font-semibold", TONE[scoreTone(score)])}>
        <AnimatedNumber value={score} />
      </span>
      {delta !== 0 ? (
        <span className="tabular text-xs font-medium text-accent">
          {delta > 0 ? "+" : "−"}
          {Math.abs(delta)}
        </span>
      ) : null}
    </span>
  );
}
