import { HIGH_MATCH_THRESHOLD, LOW_MATCH_THRESHOLD } from "@matchflow/shared";

const TICKS = Array.from({ length: 11 }, (_, i) => i * 10);

/**
 * The score as a big condensed numeral on a ruler. Zones show where the verdict
 * changes (50 / 80), so the distance to the next threshold is visible.
 */
export function ScoreFigure({ score, label }: { score: number; label: string }) {
  return (
    <figure className="w-full max-w-[280px]">
      <div className="flex items-baseline gap-2">
        <span className="tabular font-display text-[96px] font-semibold leading-[0.85] tracking-tight">{score}</span>
        <figcaption className="font-display text-[20px] text-pencil">/ 100 {label}</figcaption>
      </div>
      <svg viewBox="0 0 280 34" className="mt-3 w-full overflow-visible" role="img" aria-label={`${score} / 100`}>
        <rect x="0" y="8" width={2.8 * LOW_MATCH_THRESHOLD} height="6" className="fill-bad-soft" />
        <rect
          x={2.8 * LOW_MATCH_THRESHOLD}
          y="8"
          width={2.8 * (HIGH_MATCH_THRESHOLD - LOW_MATCH_THRESHOLD)}
          height="6"
          className="fill-warn-soft"
        />
        <rect x={2.8 * HIGH_MATCH_THRESHOLD} y="8" width={2.8 * (100 - HIGH_MATCH_THRESHOLD)} height="6" className="fill-good-soft" />
        <line x1="0" x2="280" y1="14" y2="14" className="stroke-ink" strokeWidth="1" />
        {TICKS.map((v) => (
          <line
            key={v}
            x1={2.8 * v}
            x2={2.8 * v}
            y1={v % 50 === 0 || v === HIGH_MATCH_THRESHOLD ? 8 : 11}
            y2="14"
            className="stroke-ink"
            strokeWidth="1"
          />
        ))}
        {[0, LOW_MATCH_THRESHOLD, HIGH_MATCH_THRESHOLD, 100].map((v) => (
          <text key={v} x={2.8 * v} y="30" textAnchor={v === 0 ? "start" : v === 100 ? "end" : "middle"} className="fill-pencil font-display text-[11px]">
            {v}
          </text>
        ))}
        <path d={`M${2.8 * score} 7 l-5 -7 h10 z`} className="fill-ink" />
      </svg>
    </figure>
  );
}
