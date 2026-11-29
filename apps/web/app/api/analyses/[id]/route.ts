import { getServices } from "@/lib/services";
import { apiError, handleError, json, preflight, UuidParam } from "@/lib/http";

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

export const OPTIONS = preflight;
