import type { Tone } from "@matchflow/shared";

export const TONE_CLASS: Record<Tone, { text: string; soft: string; fill: string; border: string }> = {
  good: { text: "text-good", soft: "bg-good-soft", fill: "bg-good", border: "border-good" },
  warn: { text: "text-warn", soft: "bg-warn-soft", fill: "bg-warn", border: "border-warn" },
  bad: { text: "text-bad", soft: "bg-bad-soft", fill: "bg-bad", border: "border-bad" },
};
