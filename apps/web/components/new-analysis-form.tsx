"use client";

import { ApiErrorSchema, DEMO_VACANCIES, StoredAnalysisSchema } from "@matchflow/shared";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { Button } from "./ui/button";

const CreatedSchema = z.object({ data: StoredAnalysisSchema });
const SAMPLE_LABELS = ["Mobile (HR-Tech)", "AI Automation", "Java Backend"] as const;

export function NewAnalysisForm({ profileId }: { profileId: string }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const res = await fetch("/api/analyses", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ profileId, text, ...(sourceUrl ? { sourceUrl } : {}) }),
      });
      const body: unknown = await res.json();
      if (!res.ok) {
        const parsed = ApiErrorSchema.safeParse(body);
        const issue = parsed.success ? parsed.data.error.issues?.[0]?.message : undefined;
        setError(issue ?? (parsed.success ? parsed.data.error.message : "Request failed"));
        return;
      }
      const { data } = CreatedSchema.parse(body);
      router.push(`/analyses/${data.vacancyId}`);
      router.refresh();
    } catch {
      setError("Network error — is the server running?");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted">Try a sample:</span>
        {DEMO_VACANCIES.map((v, i) => (
          <Button
            key={v.sourceUrl}
            type="button"
            variant="secondary"
            className="px-3 py-1 text-xs"
            onClick={() => {
              setText(v.text);
              setSourceUrl(v.sourceUrl);
            }}
          >
            {SAMPLE_LABELS[i] ?? `Sample ${i + 1}`}
          </Button>
        ))}
      </div>
      <label className="block">
        <span className="text-sm font-medium">Vacancy text</span>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={14}
          required
          placeholder="Paste the full job posting (German or English)…"
          className="mt-1 w-full rounded-xl border border-border bg-surface p-3 font-mono text-sm outline-none focus:border-accent"
        />
        <span className="text-xs text-muted">{text.length} / 30 000 characters, at least 50</span>
      </label>
      <label className="block">
        <span className="text-sm font-medium">Source URL (optional)</span>
        <input
          type="url"
          value={sourceUrl}
          onChange={(e) => setSourceUrl(e.target.value)}
          placeholder="https://…"
          className="mt-1 w-full rounded-xl border border-border bg-surface p-3 text-sm outline-none focus:border-accent"
        />
      </label>
      {error ? (
        <p role="alert" className="rounded-lg bg-bad-bg px-3 py-2 text-sm text-bad">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={pending || text.length < 50}>
        {pending ? "Analysing…" : "Analyse vacancy"}
      </Button>
    </form>
  );
}
