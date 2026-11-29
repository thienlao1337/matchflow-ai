import {
  AnalysisListItemSchema,
  ApiErrorSchema,
  CoverLetterSchema,
  DEMO_PROFILE,
  StoredAnalysisSchema,
  toListItem,
  type AnalysisListItem,
  type AnalysisStatus,
  type CoverLetter,
  type LetterStyle,
  type StoredAnalysis,
} from "@matchflow/shared";
import { z } from "zod";
import snapshotJson from "../data/demo-snapshot.json";

/** "api" = live server, "demo" = bundled snapshot because the server was unreachable. */
export type DataSource = "api" | "demo";
export interface Sourced<T> {
  data: T;
  source: DataSource;
}

export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;

export interface ApiClientOptions {
  baseUrl: string;
  profileId?: string;
  fetch?: FetchLike;
  timeoutMs?: number;
  snapshot?: unknown;
}

const ListResponse = z.object({ data: z.array(AnalysisListItemSchema) });
const DetailResponse = z.object({ data: StoredAnalysisSchema });
const LetterResponse = z.object({ data: CoverLetterSchema });

export function createApiClient({
  baseUrl,
  profileId = DEMO_PROFILE.id,
  fetch: fetchImpl = (url, init) => fetch(url, init),
  timeoutMs = 4_000,
  snapshot = snapshotJson,
}: ApiClientOptions) {
  // Validated lazily, once: a broken snapshot should fail loudly in tests, not at import time.
  let demo: StoredAnalysis[] | undefined;
  const demoData = () => (demo ??= z.array(StoredAnalysisSchema).parse(snapshot));

  /**
   * Falls back to the snapshot only when the server cannot be reached.
   * HTTP errors (404, 422, 500) are real answers and are surfaced as ApiRequestError.
   */
  async function request<T>(
    path: string,
    schema: z.ZodType<T>,
    fallback: () => T,
    init: RequestInit = {},
  ): Promise<Sourced<T>> {
    let res: Response;
    try {
      res = await fetchImpl(`${baseUrl}${path}`, { ...init, signal: AbortSignal.timeout(timeoutMs) });
    } catch {
      return { data: fallback(), source: "demo" };
    }
    const body: unknown = await res.json().catch(() => null);
    if (!res.ok) {
      const err = ApiErrorSchema.safeParse(body);
      throw new ApiRequestError(
        res.status,
        err.success ? err.data.error.code : "http_error",
        err.success ? err.data.error.message : `Request failed with ${res.status}`,
      );
    }
    return { data: schema.parse(body), source: "api" };
  }

  return {
    listAnalyses(): Promise<Sourced<AnalysisListItem[]>> {
      return request(
        `/api/analyses?profileId=${profileId}`,
        ListResponse.transform((r) => r.data),
        () => demoData().map(toListItem),
      );
    },
    getAnalysis(vacancyId: string): Promise<Sourced<StoredAnalysis>> {
      return request(`/api/analyses/${vacancyId}`, DetailResponse.transform((r) => r.data), () => {
        const found = demoData().find((a) => a.vacancyId === vacancyId);
        if (!found) throw new ApiRequestError(404, "analysis_not_found", "Analysis not found");
        return found;
      });
    },
    /** Same endpoint the web board uses, so both clients share one status. Demo mode keeps it local. */
    updateStatus(vacancyId: string, status: AnalysisStatus): Promise<Sourced<AnalysisStatus>> {
      return request(
        `/api/analyses/${vacancyId}`,
        DetailResponse.transform((r) => r.data.status),
        () => status,
        { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ status }) },
      );
    },
    getLetter(vacancyId: string, style: LetterStyle): Promise<Sourced<CoverLetter>> {
      return request(`/api/analyses/${vacancyId}/letter?style=${style}`, LetterResponse.transform((r) => r.data), () => {
        const found = demoData().find((a) => a.vacancyId === vacancyId)?.coverLetter;
        if (!found) throw new ApiRequestError(404, "no_letter", "No letter for this vacancy");
        // Offline: only the stored (Sie) version exists in the snapshot.
        return found;
      });
    },
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;

export const api = createApiClient({
  baseUrl: process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3100",
});
