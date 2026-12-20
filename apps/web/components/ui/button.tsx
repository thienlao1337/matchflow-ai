import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost";

/** Graphite buttons with bold labels, as in TripLedger; periwinkle marks links. */
const VARIANTS: Record<Variant, string> = {
  primary: "bg-control text-control-ink hover:bg-control-pressed",
  secondary: "bg-sheet-2 text-ink hover:bg-rule",
  ghost: "text-action hover:underline underline-offset-4",
};

export const buttonClass = (variant: Variant = "primary", className?: string) =>
  cn(
    "inline-flex min-h-10 items-center justify-center gap-2 rounded-[10px] px-5 py-2 font-display text-[15px] font-bold transition",
    "disabled:cursor-not-allowed disabled:opacity-45",
    variant === "ghost" && "min-h-0 rounded-none px-0 py-0",
    VARIANTS[variant],
    className,
  );

export function Button({
  variant,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button className={buttonClass(variant, className)} {...props} />;
}
