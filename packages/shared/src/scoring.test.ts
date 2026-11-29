import { describe, expect, it } from "vitest";
import { profile, requirements } from "./__fixtures__";
import { explainScore, recommend, scoreMatch } from "./scoring";

describe("scoreMatch", () => {
  it("gives a high score when all must-haves, language and seniority match", () => {
    const result = scoreMatch(profile, requirements);
    // 70 (must) + 7.5 (1 of 2 nice) + 10 (de B2) + 5 (mid) = 92.5 -> 93
    expect(result.matchScore).toBe(93);
    expect(result.matchedSkills).toEqual(["TypeScript", "React Native", "React.js"]);
    expect(result.missingSkills).toEqual([]);
    expect(result.matchedNiceToHave).toEqual(["PostgreSQL"]);
    expect(result.recommendation).toBe("apply");
  });

  it("reports missing must-have skills and lowers the score", () => {
    const result = scoreMatch(profile, {
      ...requirements,
      mustHaveSkills: ["TypeScript", "Kotlin", "Swift", "GraphQL"],
    });
    expect(result.missingSkills).toEqual(["Kotlin", "Swift", "GraphQL"]);
    // 17.5 + 7.5 + 10 + 5 = 40
    expect(result.matchScore).toBe(40);
    expect(result.recommendation).toBe("skip");
  });

  it("counts level-1 skills as half a match", () => {
    const result = scoreMatch(profile, { ...requirements, mustHaveSkills: ["Docker"] });
    expect(result.matchedSkills).toEqual(["Docker"]);
    expect(result.matchScore).toBe(58); // 35 + 7.5 + 10 + 5 = 57.5
  });

  it("fails the language check when the level is too low", () => {
    const result = scoreMatch(profile, { ...requirements, languages: [{ code: "de", level: "C1" }] });
    expect(result.matchScore).toBe(83); // 92.5 - 10
  });

  it("penalises red flags, capped at 15 points", () => {
    const flags = ["unbezahlter Probetag", "10 Jahre React Native", "vage Aufgaben", "Überstunden"];
    const result = scoreMatch(profile, { ...requirements, redFlags: flags });
    expect(result.matchScore).toBe(78); // 92.5 - 15 = 77.5 -> 78
    expect(result.redFlags).toHaveLength(4);
  });

  it("treats a vacancy without must-haves as fully covered", () => {
    const result = scoreMatch(profile, { ...requirements, mustHaveSkills: [] });
    expect(result.matchScore).toBe(93);
  });

  it("keeps the score in 0..100", () => {
    const result = scoreMatch(profile, {
      ...requirements,
      seniority: "lead",
      mustHaveSkills: ["Rust"],
      niceToHaveSkills: ["Go"],
      languages: [{ code: "fr", level: "C2" }],
      redFlags: ["a", "b", "c"],
    });
    expect(result.matchScore).toBe(0);
  });
});

describe("recommend", () => {
  it.each([
    [100, "apply"],
    [80, "apply"],
    [79, "consider"],
    [50, "consider"],
    [49, "skip"],
  ] as const)("score %i -> %s", (score, expected) => {
    expect(recommend(score)).toBe(expected);
  });
});

describe("explainScore", () => {
  it("adds up to the score and shows each component", () => {
    const b = explainScore(profile, { ...requirements, redFlags: ["unbezahlter Probetag"] });
    expect(b.components.map((c) => [c.key, c.credit, c.total, c.points])).toEqual([
      ["mustHave", 3, 3, 70],
      ["niceToHave", 1, 2, 7.5],
      ["languages", 1, 1, 10],
      ["seniority", 1, 1, 5],
    ]);
    expect(b.redFlags).toEqual({ count: 1, perFlag: 5, cap: 15, points: -5 });
    expect(b.raw).toBe(92.5);
    expect(b.total).toBe(scoreMatch(profile, { ...requirements, redFlags: ["unbezahlter Probetag"] }).matchScore);
  });
});
