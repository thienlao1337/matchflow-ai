import { UpdateAnalysisStatusSchema } from "@matchflow/shared";
import { getServices } from "@/lib/services";
import { apiError, handleError, json, parseBody, preflight, UuidParam } from "@/lib/http";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const id = UuidParam.safeParse((await ctx.params).id);
  if (!id.success) return apiError(400, "invalid_id", "Analysis id must be a UUID");
  try {
    const { store } = await getServices();
    const analysis = await store.getAnalysis(id.data);
    return analysis ? json({ data: analysis }) : apiError(404, "analysis_not_found", "Analysis not found");
  } catch (error) {
    return handleError(error);
  }
}

/** Moves the vacancy between board columns (web board, mobile swipes). */
export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const id = UuidParam.safeParse((await ctx.params).id);
  if (!id.success) return apiError(400, "invalid_id", "Analysis id must be a UUID");
  const body = await parseBody(req, UpdateAnalysisStatusSchema);
  if (!body.ok) return body.response;
  try {
    const { store } = await getServices();
    const updated = await store.updateStatus(id.data, body.data.status);
    return updated ? json({ data: updated }) : apiError(404, "analysis_not_found", "Analysis not found");
  } catch (error) {
    return handleError(error);
  }
}

export const OPTIONS = preflight;
