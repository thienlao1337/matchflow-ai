import { LetterStyleSchema } from "@matchflow/shared";
import { z } from "zod";
import { getLetter } from "@/lib/letters";
import { getServices } from "@/lib/services";
import { apiError, handleError, json, preflight, UuidParam, validationError } from "@/lib/http";

const QuerySchema = z.object({ style: LetterStyleSchema.default("sie") });

/**
 * Letter in the requested form of address. The stored letter is returned as-is
 * when the style matches; otherwise it is written on demand (not persisted).
 */
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const id = UuidParam.safeParse((await ctx.params).id);
  if (!id.success) return apiError(400, "invalid_id", "Analysis id must be a UUID");
  const query = QuerySchema.safeParse(Object.fromEntries(new URL(req.url).searchParams));
  if (!query.success) return validationError(query.error);
  try {
    const { store } = await getServices();
    const stored = await store.getAnalysis(id.data);
    if (!stored) return apiError(404, "analysis_not_found", "Analysis not found");
    const result = await getLetter(stored, query.data.style);
    if (result.ok) return json({ data: result.letter });
    return result.reason === "no_letter"
      ? apiError(409, "no_letter", "No letter for a skipped match")
      : apiError(404, "profile_not_found", "Profile not found");
  } catch (error) {
    return handleError(error);
  }
}

export const OPTIONS = preflight;
