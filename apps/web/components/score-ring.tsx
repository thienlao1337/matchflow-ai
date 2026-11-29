import { cn } from "@/lib/cn";
import { scoreTone } from "@/lib/format";

const STROKE = { good: "stroke-good", warn: "stroke-warn", bad: "stroke-bad" } as const;

export function ScoreRing({ score, size = 112 }: { score: number; size?: number }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const tone = scoreTone(score);
  return (
    <div className="relative inline-flex" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="-rotate-90" width={size} height={size} aria-hidden>
        <circle cx="50" cy="50" r={radius} className="fill-none stroke-surface-muted" strokeWidth="9" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          className={cn("fill-none transition-[stroke-dashoffset] duration-700", STROKE[tone])}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - score / 100)}
        />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-semibold tabular-nums">{score}</span>
        <span className="text-xs text-muted">match</span>
      </span>
    </div>
  );
}
