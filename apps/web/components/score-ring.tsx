import { scoreTone } from "@matchflow/shared";
import { cn } from "@/lib/cn";

const STROKE = { good: "stroke-good", warn: "stroke-warn", bad: "stroke-bad" } as const;
const TEXT = { good: "text-good", warn: "text-warn", bad: "text-bad" } as const;

export function ScoreRing({ score, label, size = 132 }: { score: number; label: string; size?: number }) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const tone = scoreTone(score);
  return (
    <div className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="-rotate-90" width={size} height={size} aria-hidden>
        <circle cx="50" cy="50" r={radius} className="fill-none stroke-surface-muted" strokeWidth="6" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          className={cn("fill-none", STROKE[tone])}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - score / 100)}
        />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn("tabular text-[44px] font-medium leading-none tracking-tight", TEXT[tone])}>{score}</span>
        <span className="mt-1 text-xs text-muted">{label}</span>
      </span>
    </div>
  );
}
