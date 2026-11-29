import type { Tone } from "@matchflow/shared";

export const TONE_CLASS: Record<Tone, { text: string; bg: string; fill: string }> = {
  good: { text: "text-good", bg: "bg-good-bg", fill: "bg-good" },
  warn: { text: "text-warn", bg: "bg-warn-bg", fill: "bg-warn" },
  bad: { text: "text-bad", bg: "bg-bad-bg", fill: "bg-bad" },
};
