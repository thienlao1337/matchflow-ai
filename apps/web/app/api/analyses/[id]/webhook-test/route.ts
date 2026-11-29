import { sendHighMatchWebhook } from "@matchflow/ai";
import { HIGH_MATCH_THRESHOLD, buildHighMatchPayload } from "@matchflow/shared";
import { getServices } from "@/lib/services";
import { apiError, handleError, json, preflight, UuidParam } from "@/lib/http";

/**
 * Sends the real high-match payload to MATCH_WEBHOOK_URL. Without a URL it is a
 * dry run: the payload is built and validated, and the response says nothing was sent.
 */
export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const id = UuidParam.safeParse((await ctx.params).id);
  if (!id.success) return apiError(400, "invalid_id", "Analysis id must be a UUID");
  try {
    const { store, webhookUrl } = await getServices();
    const stored = await store.getAnalysis(id.data);
    if (!stored) return apiError(404, "analysis_not_found", "Analysis not found");
    if (stored.analysis.matchScore < HIGH_MATCH_THRESHOLD) {
      return apiError(409, "below_threshold", `Webhooks fire from a score of ${HIGH_MATCH_THRESHOLD}`);
    }
    const payload = buildHighMatchPayload({
      profile: { id: stored.profileId },
      requirements: stored.requirements,
      analysis: stored.analysis,
      sourceUrl: stored.sourceUrl,
      sentAt: new Date(),
    });
    if (!webhookUrl) return json({ data: { mode: "dry_run" as const, delivered: false, payload } });
    const delivered = await sendHighMatchWebhook(payload, { url: webhookUrl });
    return json({ data: { mode: "live" as const, delivered, payload } }, delivered ? 200 : 502);
  } catch (error) {
    return handleError(error);
  }
}

export const OPTIONS = preflight;
