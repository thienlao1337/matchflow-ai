import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost";

/** Königsblau = the one colour that means "you can act here". */
const VARIANTS: Record<Variant, string> = {
  primary: "bg-action text-action-ink hover:brightness-110",
  secondary: "border border-ink/25 text-ink hover:border-ink hover:bg-sheet-2",
  ghost: "text-action hover:underline underline-offset-4",
};

export const buttonClass = (variant: Variant = "primary", className?: string) =>
  cn(
    "inline-flex items-center justify-center gap-2 rounded px-4 py-2 font-display text-[16px] font-semibold transition",
    "disabled:cursor-not-allowed disabled:opacity-45",
    variant === "ghost" && "px-0 py-0",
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
