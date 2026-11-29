/**
 * Fixed-window limiter keyed by client IP. In-memory, so on serverless it limits
 * per instance — enough to stop a demo link from draining the API quota or budget,
 * not a substitute for an edge/Redis limiter in production.
 */
export interface RateLimiter {
  check(key: string): { ok: true } | { ok: false; retryAfterSec: number };
}

export function createRateLimiter({
  limit,
  windowMs,
  now = Date.now,
}: {
  limit: number;
  windowMs: number;
  now?: () => number;
}): RateLimiter {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return {
    check(key) {
      const t = now();
      const entry = hits.get(key);
      if (!entry || entry.resetAt <= t) {
        hits.set(key, { count: 1, resetAt: t + windowMs });
        return { ok: true };
      }
      if (entry.count >= limit) return { ok: false, retryAfterSec: Math.ceil((entry.resetAt - t) / 1000) };
      entry.count += 1;
      return { ok: true };
    },
  };
}

export function clientKey(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}
