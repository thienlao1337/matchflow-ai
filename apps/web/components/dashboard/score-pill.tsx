import { scoreTone } from "@matchflow/shared";
import { cn } from "@/lib/cn";
import { AnimatedNumber } from "../animated-number";

const TONE = { good: "text-good", warn: "text-warn", bad: "text-bad" } as const;

/** Condensed figure in the verdict's ink, with the what-if delta in action blue. */
export function ScorePill({ score, delta, size = "md" }: { score: number; delta: number; size?: "md" | "lg" }) {
  return (
    <span className="inline-flex items-baseline gap-1.5 font-display">
      <span className={cn("font-semibold leading-none", size === "lg" ? "text-[31px]" : "text-[25px]", TONE[scoreTone(score)])}>
        <AnimatedNumber value={score} />
      </span>
      {delta !== 0 ? (
        <span className="tabular text-[14px] font-semibold text-action">
          {delta > 0 ? "+" : "−"}
          {Math.abs(delta)}
        </span>
      ) : null}
    </span>
  );
}
