import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost";

/** Königsblau = the one colour that means "you can act here". */
const VARIANTS: Record<Variant, string> = {
  primary: "bg-action text-action-ink hover:shadow-sm hover:brightness-110",
  secondary: "border border-rule text-action hover:bg-action-soft/60",
  ghost: "text-action hover:underline underline-offset-4",
};

export const buttonClass = (variant: Variant = "primary", className?: string) =>
  cn(
    "inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-6 py-2 font-display text-[15px] font-medium tracking-[0.01em] transition",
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
