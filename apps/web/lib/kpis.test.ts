import { describe, expect, it } from "vitest";
import { computeKpis, topSkillGap, type KpiInput } from "./kpis";

const item = (matchScore: number, status: KpiInput["status"], missingSkills: string[] = []): KpiInput => ({
  matchScore,
  status,
  missingSkills,
});

describe("computeKpis", () => {
  it("excludes skipped vacancies from the pipeline, average and gaps", () => {
    const kpis = computeKpis([
      item(90, "applied", ["Python"]),
      item(70, "shortlisted", ["Python", "n8n"]),
      item(20, "skipped", ["Java", "Java EE"]),
      item(60, "to_review", ["Kubernetes"]),
    ]);
    expect(kpis).toEqual({
      active: 3,
      skipped: 1,
      avgMatch: 73,
      strong: 1,
      applied: 1,
      shortlisted: 1,
      topGap: { skill: "Python", count: 2 },
    });
  });

  it("has no average without active vacancies", () => {
    expect(computeKpis([item(50, "skipped")]).avgMatch).toBeNull();
  });
});

describe("topSkillGap", () => {
  it("counts aliases as one skill", () => {
    expect(topSkillGap([{ missingSkills: ["Kubernetes"] }, { missingSkills: ["k8s"] }])).toEqual({
      skill: "Kubernetes",
      count: 2,
    });
  });
});
