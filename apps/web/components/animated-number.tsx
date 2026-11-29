"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

const DURATION_MS = 450;

/**
 * Counts from the previous value to the new one (ease-out cubic). Interrupted
 * counts continue from what is on screen; reduced motion jumps straight there.
 */
export function AnimatedNumber({ value, className }: { value: number; className?: string }) {
  const [display, setDisplay] = useState(value);
  const shown = useRef(value);

  useEffect(() => {
    const from = shown.current;
    if (from === value) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.current = value;
      setDisplay(value);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / DURATION_MS);
      const next = Math.round(from + (value - from) * (1 - (1 - p) ** 3));
      shown.current = next;
      setDisplay(next);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <span className={cn("tabular", className)}>{display}</span>;
}
