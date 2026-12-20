"use client";

import { cn } from "@/lib/cn";

/** Switch between two to four views: a Material 3 segmented button. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  size = "md",
}: {
  options: ReadonlyArray<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
  label: string;
  size?: "sm" | "md";
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex overflow-hidden rounded-full border border-pencil/50">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "font-display font-medium transition-colors [&+&]:border-l [&+&]:border-pencil/50",
            size === "sm" ? "px-3 py-1 text-[14px]" : "px-4 py-1.5 text-[15px]",
            o.value === value ? "bg-action-soft text-ink" : "text-pencil hover:bg-sheet-2 hover:text-ink",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
