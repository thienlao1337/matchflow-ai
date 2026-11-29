import { HighMatchWebhookPayloadSchema, type HighMatchWebhookPayload } from "@matchflow/shared";

export type FetchLike = (input: string, init: RequestInit) => Promise<Response>;

export interface WebhookOptions {
  url: string;
  fetch?: FetchLike;
  timeoutMs?: number;
}

/**
 * Sends a "high match" notification (Telegram bot bridge, n8n, Zapier, ...).
 * Never throws: a failed notification must not fail the analysis.
 */
export async function sendHighMatchWebhook(
  payload: HighMatchWebhookPayload,
  { url, fetch: fetchImpl = fetch, timeoutMs = 5_000 }: WebhookOptions,
): Promise<boolean> {
  const body = HighMatchWebhookPayloadSchema.parse(payload);
  try {
    const res = await fetchImpl(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
    return res.ok;
  } catch {
    return false;
  }
}
