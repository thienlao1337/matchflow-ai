import { z } from "zod";

/**
 * Each browser gets its own workspace: a profile with a random id, kept in an
 * httpOnly cookie. Kept free of heavy imports because proxy.ts loads it.
 */
export const WORKSPACE_COOKIE = "mf_workspace";
/** Carries a freshly minted id to the page render of the request that created it. */
export const WORKSPACE_HEADER = "x-mf-workspace";
export const WORKSPACE_MAX_AGE = 60 * 60 * 24 * 365;

export function parseWorkspaceId(raw: string | null | undefined): string | null {
  const parsed = z.uuid().safeParse(raw);
  return parsed.success ? parsed.data : null;
}
