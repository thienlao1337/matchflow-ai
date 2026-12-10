import { DEMO_PROFILE, type AnalysisResult } from "@matchflow/shared";
import { describe, expect, it } from "vitest";
import { createMemoryStore } from "./memory";

const result: AnalysisResult = {
  requirements: {
    title: "Dev",
    company: "ACME",
    location: "Berlin",
    remotePolicy: "hybrid",
    seniority: "mid",
    mustHaveSkills: [],
    niceToHaveSkills: [],
    languages: [],
    salary: null,
    salaryEstimate: "n/a",
    redFlags: [],
    summary: "x",
  },
  analysis: {
    matchScore: 90,
    matchedSkills: ["React"],
    missingSkills: [],
    matchedNiceToHave: [],
    redFlags: [],
    salaryEstimate: "n/a",
    recommendation: "apply",
  },
  coverLetter: null,
  webhookSent: false,
};

describe("createMemoryStore", () => {
  it("stores analyses per profile and lists them newest first", async () => {
    const store = createMemoryStore({ profiles: [DEMO_PROFILE] });
    const input = { profileId: DEMO_PROFILE.id, text: "x".repeat(60) };
    const first = await store.saveAnalysis(input, result);
    await new Promise((r) => setTimeout(r, 2));
    const second = await store.saveAnalysis(input, { ...result, analysis: { ...result.analysis, matchScore: 40 } });

    const list = await store.listAnalyses(DEMO_PROFILE.id);
    expect(list.map((i) => i.vacancyId)).toEqual([second.vacancyId, first.vacancyId]);
    expect(list[0]?.matchScore).toBe(40);
    expect(await store.getAnalysis(first.vacancyId)).toEqual(first);
    expect(await store.listAnalyses("00000000-0000-4000-8000-00000000ffff")).toEqual([]);
  });

  it("starts analyses in review and updates their status", async () => {
    const store = createMemoryStore({ profiles: [DEMO_PROFILE] });
    const saved = await store.saveAnalysis({ profileId: DEMO_PROFILE.id, text: "x".repeat(60) }, result);
    expect(saved.status).toBe("to_review");
    expect((await store.updateStatus(saved.vacancyId, "applied"))?.status).toBe("applied");
    expect((await store.listAnalyses(DEMO_PROFILE.id))[0]?.status).toBe("applied");
    expect((await store.listStoredAnalyses(DEMO_PROFILE.id))[0]?.status).toBe("applied");
    expect(await store.updateStatus("00000000-0000-4000-8000-00000000ffff", "applied")).toBeNull();
  });

  it("updates only the given profile fields", async () => {
    const store = createMemoryStore({ profiles: [DEMO_PROFILE] });
    const updated = await store.updateProfile(DEMO_PROFILE.id, { fullName: "Ivan Kucher", yearsOfExperience: 1 });
    expect(updated).toEqual({ ...DEMO_PROFILE, fullName: "Ivan Kucher", yearsOfExperience: 1 });
    expect(await store.getProfile(DEMO_PROFILE.id)).toEqual(updated);
    expect(await store.updateProfile("00000000-0000-4000-8000-00000000ffff", { fullName: "X" })).toBeNull();
  });

  it("creates a profile under a given id only once", async () => {
    const store = createMemoryStore();
    const { id: _id, ...input } = DEMO_PROFILE;
    const id = "11111111-1111-4111-8111-111111111111";
    expect(await store.createProfileIfMissing(id, input)).toBe(true);
    expect(await store.createProfileIfMissing(id, { ...input, fullName: "Other" })).toBe(false);
    expect((await store.getProfile(id))?.fullName).toBe(DEMO_PROFILE.fullName);
  });
});
