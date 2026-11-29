import { getServices } from "@/lib/services";
import { apiError, handleError, json, preflight, UuidParam } from "@/lib/http";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const id = UuidParam.safeParse((await ctx.params).id);
  if (!id.success) return apiError(400, "invalid_id", "Profile id must be a UUID");
  try {
    const { store } = await getServices();
    const profile = await store.getProfile(id.data);
    return profile ? json({ data: profile }) : apiError(404, "profile_not_found", "Profile not found");
  } catch (error) {
    return handleError(error);
  }
}

export const OPTIONS = preflight;
