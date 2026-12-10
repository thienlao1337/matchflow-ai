import "server-only";
import { DEMO_PROFILE } from "@matchflow/shared";
import { cookies, headers } from "next/headers";
import { getServices } from "./services";
import { WORKSPACE_COOKIE, WORKSPACE_HEADER, parseWorkspaceId } from "./workspace-cookie";
import { ensureWorkspace } from "./workspace";

/**
 * The profile this browser works with: its own workspace (created on first
 * use), or the read-only demo profile when cookies are unavailable.
 */
export async function currentProfileId(): Promise<string | null> {
  const [{ store }, jar, hdrs] = await Promise.all([getServices(), cookies(), headers()]);
  const id = parseWorkspaceId(jar.get(WORKSPACE_COOKIE)?.value ?? hdrs.get(WORKSPACE_HEADER));
  if (id) {
    await ensureWorkspace(store, id);
    return id;
  }
  return (await store.getProfile(DEMO_PROFILE.id)) ? DEMO_PROFILE.id : null;
}
