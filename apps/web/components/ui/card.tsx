import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Sections are parts of one sheet, divided by a rule — not separate boxes.
 * `form` is a filled-in form inside the sheet (Personalbogen, trays).
 */
export function Card({ className, variant = "section", ...props }: HTMLAttributes<HTMLElement> & { variant?: "section" | "form" }) {
  return (
    <section
      className={cn(
        variant === "section" ? "border-t border-rule pt-6" : "rounded-[20px] bg-sheet-2 p-5",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({ title, aside, id }: { title: ReactNode; aside?: ReactNode; id?: string }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <h2 id={id} className="font-display text-[20px] font-extrabold leading-tight tracking-tight">
        {title}
      </h2>
      {aside}
    </div>
  );
}
