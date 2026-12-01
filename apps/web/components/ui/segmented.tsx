"use client";

import { cn } from "@/lib/cn";

/** Switch between two to four views; the active option is underlined like a selected register. */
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
    <div role="group" aria-label={label} className="inline-flex gap-1 rounded border border-rule p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-[3px] font-display font-semibold transition-colors",
            size === "sm" ? "px-2 py-0.5 text-[14px]" : "px-3 py-1 text-[15px]",
            o.value === value ? "bg-ink text-sheet" : "text-pencil hover:text-ink",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
