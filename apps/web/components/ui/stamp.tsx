import type { Tone } from "@matchflow/shared";
import { cn } from "@/lib/cn";

const INK: Record<Tone, string> = { good: "text-good", warn: "text-warn", bad: "text-bad" };

/**
 * A rubber stamp. The only place set in capitals, because real stamps are.
 * `land` plays the one orchestrated motion on the page: the stamp coming down.
 */
export function Stamp({
  tone,
  children,
  size = "md",
  rotate = -4,
  land = false,
  className,
}: {
  tone: Tone | "ink";
  children: string;
  size?: "sm" | "md" | "lg";
  rotate?: number;
  land?: boolean;
  className?: string;
}) {
  return (
    <span
      style={{ transform: `rotate(${rotate}deg)`, ["--stamp-rotate" as string]: `${rotate}deg` }}
      className={cn(
        "stamp-ink inline-block whitespace-nowrap border-current font-display font-bold uppercase leading-none tracking-[0.08em]",
        tone === "ink" ? "text-ink" : INK[tone],
        size === "sm" && "rounded-[3px] border-[1.5px] px-1.5 py-1 text-[11px]",
        size === "md" && "rounded-[4px] border-2 px-2.5 py-1.5 text-[15px]",
        size === "lg" && "rounded-[5px] border-[3px] px-4 py-2 text-[25px] outline outline-1 outline-offset-[3px] outline-current",
        land && "stamp-land",
        className,
      )}
    >
      {children}
    </span>
  );
}
