import { DEMO_PROFILE, type StoredAnalysis } from "@matchflow/shared";
import { requirements } from "@matchflow/shared/fixtures";
import { describe, expect, it } from "vitest";
import { NO_SIMULATION, applySimulation, rescore, simulationReducer, suggestedSkills } from "./simulation";

const stored = (overrides: Partial<StoredAnalysis["requirements"]> = {}, status: StoredAnalysis["status"] = "to_review"): StoredAnalysis => ({
  requirements: { ...requirements, ...overrides },
  analysis: {
    matchScore: 0,
    matchedSkills: [],
    missingSkills: [],
    matchedNiceToHave: [],
    redFlags: [],
    salaryEstimate: "",
    recommendation: "skip",
  },
  coverLetter: null,
  webhookSent: false,
  status,
  vacancyText: "",
  vacancyId: crypto.randomUUID(),
  profileId: DEMO_PROFILE.id,
  sourceUrl: null,
  createdAt: new Date().toISOString(),
});

describe("simulation", () => {
  it("toggles own skills off and on again", () => {
    const off = simulationReducer(NO_SIMULATION, { type: "toggleOwn", skill: "React" });
    expect(applySimulation(DEMO_PROFILE, off).skills.map((s) => s.name)).not.toContain("React");
    const on = simulationReducer(off, { type: "toggleOwn", skill: "react.js" });
    expect(applySimulation(DEMO_PROFILE, on)).toBe(DEMO_PROFILE);
  });

  it("adds skills once, by normalised name", () => {
    let sim = simulationReducer(NO_SIMULATION, { type: "toggleAdded", skill: " Python " });
    sim = simulationReducer(sim, { type: "toggleAdded", skill: "k8s" });
    sim = simulationReducer(sim, { type: "toggleAdded", skill: "kubernetes" });
    expect(sim.added).toEqual(["Python"]);
  });

  it("overrides the German level", () => {
    const sim = simulationReducer(NO_SIMULATION, { type: "setGerman", level: "C1" });
    expect(applySimulation(DEMO_PROFILE, sim).languages).toContainEqual({ code: "de", level: "C1" });
  });

  it("rescoring shows the delta a new skill makes", () => {
    const analyses = [stored({ mustHaveSkills: ["TypeScript", "Python"] })];
    const sim = simulationReducer(NO_SIMULATION, { type: "toggleAdded", skill: "Python" });
    const [row] = rescore(analyses, DEMO_PROFILE, applySimulation(DEMO_PROFILE, sim));
    expect(row?.analysis.missingSkills).toEqual([]);
    expect(row?.delta).toBe(35);
  });

  it("suggests missing must-haves from active vacancies, most frequent first", () => {
    const analyses = [
      stored({ mustHaveSkills: ["Python", "n8n", "TypeScript"] }),
      stored({ mustHaveSkills: ["python", "Kubernetes"] }),
      stored({ mustHaveSkills: ["Java"] }, "skipped"),
    ];
    expect(suggestedSkills(analyses, DEMO_PROFILE)).toEqual(["Python", "Kubernetes", "n8n"]);
  });
});
