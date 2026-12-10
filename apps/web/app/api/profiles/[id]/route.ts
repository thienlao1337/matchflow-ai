import { UpdateCandidateProfileSchema } from "@matchflow/shared";
import { getServices } from "@/lib/services";
import { apiError, handleError, json, parseBody, preflight, UuidParam } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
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

/** Edits the profile from the dashboard's candidate sheet; only the given fields change. */
export async function PATCH(req: Request, ctx: Ctx) {
  const id = UuidParam.safeParse((await ctx.params).id);
  if (!id.success) return apiError(400, "invalid_id", "Profile id must be a UUID");
  const body = await parseBody(req, UpdateCandidateProfileSchema);
  if (!body.ok) return body.response;
  try {
    const { store } = await getServices();
    const profile = await store.updateProfile(id.data, body.data);
    return profile ? json({ data: profile }) : apiError(404, "profile_not_found", "Profile not found");
  } catch (error) {
    return handleError(error);
  }
}

export const OPTIONS = preflight;
