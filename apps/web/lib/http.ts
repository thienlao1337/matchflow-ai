import { ProfileNotFoundError } from "@matchflow/ai";
import type { ApiError } from "@matchflow/shared";
import { z } from "zod";

/** The mobile app (and Expo Web preview) calls the API cross-origin. */
export const CORS_HEADERS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,POST,PATCH,OPTIONS",
  "access-control-allow-headers": "content-type",
} as const;

export function json<T>(body: T, status = 200): Response {
  return Response.json(body, { status, headers: CORS_HEADERS });
}

export function apiError(
  status: number,
  code: string,
  message: string,
  issues?: ApiError["error"]["issues"],
): Response {
  const body: ApiError = { error: { code, message, ...(issues ? { issues } : {}) } };
  return json(body, status);
}

export function preflight(): Response {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export function validationError(error: z.ZodError): Response {
  return apiError(
    422,
    "validation_failed",
    "Request validation failed",
    error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
  );
}

/** Parses a JSON body against a schema; returns a ready error Response on failure. */
export async function parseBody<S extends z.ZodType>(
  req: Request,
  schema: S,
): Promise<{ ok: true; data: z.infer<S> } | { ok: false; response: Response }> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return { ok: false, response: apiError(400, "invalid_json", "Body must be valid JSON") };
  }
  const parsed = schema.safeParse(raw);
  return parsed.success
    ? { ok: true, data: parsed.data }
    : { ok: false, response: validationError(parsed.error) };
}

export const UuidParam = z.uuid();

/** Maps domain errors to HTTP; anything unexpected becomes a 500 without leaking details. */
export function handleError(error: unknown): Response {
  if (error instanceof ProfileNotFoundError) return apiError(404, "profile_not_found", error.message);
  console.error(error);
  return apiError(500, "internal_error", "Unexpected server error");
}
