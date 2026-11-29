import { VacancyInputSchema } from "@matchflow/shared";
import { z } from "zod";
import { analyzeAndStore, getServices } from "@/lib/services";
import { handleError, json, parseBody, preflight, validationError } from "@/lib/http";

const ListQuerySchema = z.object({
  profileId: z.uuid(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export async function GET(req: Request) {
  const query = ListQuerySchema.safeParse(Object.fromEntries(new URL(req.url).searchParams));
  if (!query.success) return validationError(query.error);
  try {
    const { store } = await getServices();
    return json({ data: await store.listAnalyses(query.data.profileId, query.data.limit) });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: Request) {
  const body = await parseBody(req, VacancyInputSchema);
  if (!body.ok) return body.response;
  try {
    return json({ data: await analyzeAndStore(body.data) }, 201);
  } catch (error) {
    return handleError(error);
  }
}

export const OPTIONS = preflight;
