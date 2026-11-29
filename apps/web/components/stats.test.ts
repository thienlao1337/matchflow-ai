import type { AnalysisListItem } from "@matchflow/shared";
import { describe, expect, it } from "vitest";
import { topSkillGap } from "./stats";

const item = (missingSkills: string[]): AnalysisListItem => ({
  vacancyId: crypto.randomUUID(),
  title: "t",
  company: "c",
  location: "l",
  sourceUrl: null,
  matchScore: 50,
  recommendation: "consider",
  matchedSkills: [],
  missingSkills,
  createdAt: new Date().toISOString(),
});

describe("topSkillGap", () => {
  it("counts aliases as one skill", () => {
    expect(topSkillGap([item(["Kubernetes"]), item(["k8s", "Python"]), item(["Python"])])).toEqual({
      skill: "Kubernetes",
      count: 2,
    });
  });

  it("returns null without gaps", () => {
    expect(topSkillGap([item([])])).toBeNull();
  });
});
