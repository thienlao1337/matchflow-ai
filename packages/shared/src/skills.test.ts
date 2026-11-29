import { describe, expect, it } from "vitest";
import { normalizeSkill, uniqueSkills } from "./skills";

describe("normalizeSkill", () => {
  it("maps aliases to one canonical name", () => {
    expect(normalizeSkill("React.js")).toBe("react");
    expect(normalizeSkill(" TS ")).toBe("typescript");
    expect(normalizeSkill("Postgres")).toBe("postgresql");
  });

  it("strips parenthesised qualifiers", () => {
    expect(normalizeSkill("TypeScript (strict mode)")).toBe("typescript");
  });

  it("leaves unknown skills lower-cased", () => {
    expect(normalizeSkill("Figma")).toBe("figma");
  });
});

describe("uniqueSkills", () => {
  it("deduplicates by normalised name and keeps the first spelling", () => {
    expect(uniqueSkills(["React", "react.js", "Node", "Node.js", ""])).toEqual(["React", "Node"]);
  });
});
