import { createMemoryStore } from "@matchflow/db/memory";
import { DEMO_PROFILE, DEMO_VACANCIES } from "@matchflow/shared";
import { describe, expect, it } from "vitest";
import { seedDemoAnalyses } from "./demo-seed";

describe("seedDemoAnalyses", () => {
  it("seeds an empty store once and leaves a seeded store alone", async () => {
    const store = createMemoryStore({ profiles: [DEMO_PROFILE] });
    expect(await seedDemoAnalyses(store)).toBe(DEMO_VACANCIES.length);
    expect(await seedDemoAnalyses(store)).toBe(0);
    expect(await store.listAnalyses(DEMO_PROFILE.id)).toHaveLength(DEMO_VACANCIES.length);
  });
});
