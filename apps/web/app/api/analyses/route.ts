import { VacancyInputSchema } from "@matchflow/shared";
import { z } from "zod";
import { analyzeAndStore, getServices } from "@/lib/services";
import { apiError, handleError, json, parseBody, preflight, validationError } from "@/lib/http";
import { clientKey, createRateLimiter } from "@/lib/rate-limit";

/** Only LLM-backed analyses cost money or free-tier quota; the offline demo analyzer is not limited. */
const llmLimiter = createRateLimiter({ limit: 10, windowMs: 60 * 60 * 1000 });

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
    const { analyzer } = await getServices();
    if (analyzer.mode === "llm") {
      const limit = llmLimiter.check(clientKey(req));
      if (!limit.ok) {
        const res = apiError(429, "rate_limited", `Too many analyses, retry in ${limit.retryAfterSec}s`);
        res.headers.set("retry-after", String(limit.retryAfterSec));
        return res;
      }
    }
    const { stored, trace } = await analyzeAndStore(body.data);
    return json({ data: stored, trace }, 201);
  } catch (error) {
    return handleError(error);
  }
}

export const OPTIONS = preflight;
