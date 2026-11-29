import { CreateCandidateProfileSchema } from "@matchflow/shared";
import { getServices } from "@/lib/services";
import { handleError, json, parseBody, preflight } from "@/lib/http";

export async function GET() {
  try {
    const { store } = await getServices();
    return json({ data: await store.listProfiles() });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: Request) {
  const body = await parseBody(req, CreateCandidateProfileSchema);
  if (!body.ok) return body.response;
  try {
    const { store } = await getServices();
    return json({ data: await store.createProfile(body.data) }, 201);
  } catch (error) {
    return handleError(error);
  }
}

export const OPTIONS = preflight;
