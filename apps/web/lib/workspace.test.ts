import { createMemoryStore } from "@matchflow/db/memory";
import { DEMO_PROFILE, DEMO_VACANCIES } from "@matchflow/shared";
import { describe, expect, it } from "vitest";
import { ensureWorkspace } from "./workspace";
import { parseWorkspaceId } from "./workspace-cookie";

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";

describe("ensureWorkspace", () => {
  it("gives each workspace its own copy of the demo profile and analyses, once", async () => {
    const store = createMemoryStore({ profiles: [DEMO_PROFILE] });
    await ensureWorkspace(store, A);
    await ensureWorkspace(store, A);
    await ensureWorkspace(store, B);

    expect((await store.getProfile(A))?.fullName).toBe(DEMO_PROFILE.fullName);
    expect(await store.listAnalyses(A)).toHaveLength(DEMO_VACANCIES.length);
    expect(await store.listAnalyses(B)).toHaveLength(DEMO_VACANCIES.length);

    await store.updateProfile(A, { fullName: "Ivan Kucher" });
    expect((await store.getProfile(B))?.fullName).toBe(DEMO_PROFILE.fullName);
  });

  it("never seeds into the shared demo profile", async () => {
    const store = createMemoryStore({ profiles: [DEMO_PROFILE] });
    await ensureWorkspace(store, DEMO_PROFILE.id);
    expect(await store.listAnalyses(DEMO_PROFILE.id)).toHaveLength(0);
  });
});

describe("parseWorkspaceId", () => {
  it("accepts UUIDs only", () => {
    expect(parseWorkspaceId(A)).toBe(A);
    expect(parseWorkspaceId("nope")).toBeNull();
    expect(parseWorkspaceId(undefined)).toBeNull();
  });
});
