"use client";

import { buildHighMatchPayload, type StoredAnalysis } from "@matchflow/shared";
import { useState } from "react";
import { useI18n } from "@/lib/i18n/provider";
import { Button } from "../ui/button";
import { Card, CardHeader } from "../ui/card";
import { useToast } from "../ui/toast";
import { JsonBlock } from "./json-block";

/** Shows the exact payload a high match sends and lets the user fire a test. */
export function WebhookPreview({ stored }: { stored: StoredAnalysis }) {
  const { t } = useI18n();
  const toast = useToast();
  const [sending, setSending] = useState(false);
  // Fixed timestamp for the preview so server and client render the same thing.
  const preview = buildHighMatchPayload({
    profile: { id: stored.profileId },
    requirements: stored.requirements,
    analysis: stored.analysis,
    sourceUrl: stored.sourceUrl,
    sentAt: new Date(stored.createdAt),
  });

  async function send() {
    setSending(true);
    try {
      const res = await fetch(`/api/analyses/${stored.vacancyId}/webhook-test`, { method: "POST" });
      const body = (await res.json()) as { data?: { mode: "dry_run" | "live"; delivered: boolean } };
      if (body.data?.mode === "dry_run") toast(t.webhook.dryRun, "info");
      else if (body.data?.delivered) toast(t.webhook.sent);
      else toast(t.webhook.failed, "error");
    } catch {
      toast(t.webhook.failed, "error");
    } finally {
      setSending(false);
    }
  }

  return (
    <Card>
      <CardHeader
        title={t.webhook.title}
        aside={
          <Button variant="secondary" onClick={send} disabled={sending}>
            {sending ? t.webhook.sending : t.webhook.send}
          </Button>
        }
      />
      <p className="mb-3 text-[15px] text-pencil">{t.webhook.hint}</p>
      <div className="mb-2 flex items-center gap-2 text-[13px] text-pencil">
        <span className="rounded-md bg-sheet-2 px-1.5 py-0.5 font-mono text-ink">POST</span>
        <span className="font-mono">MATCH_WEBHOOK_URL</span>
      </div>
      <JsonBlock value={preview} label={t.webhook.title} />
    </Card>
  );
}
