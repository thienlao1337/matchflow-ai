import { DEMO_PROFILE, UpdateCandidateProfileSchema } from "@matchflow/shared";
import { describe, expect, it } from "vitest";
import { languageLevel, NEW_SKILL_LEVEL, toDraft, withLanguage, withSkill, withSkillLevel, withoutSkill } from "./profile-draft";

const draft = toDraft(DEMO_PROFILE);

describe("profile draft", () => {
  it("starts from the profile and is a valid PATCH body", () => {
    expect(draft.fullName).toBe(DEMO_PROFILE.fullName);
    expect(UpdateCandidateProfileSchema.safeParse(draft).success).toBe(true);
    expect(draft).not.toHaveProperty("id");
  });

  it("sets, adds and removes language levels", () => {
    expect(languageLevel(withLanguage(draft, "de", "C1"), "de")).toBe("C1");
    expect(languageLevel(withLanguage(draft, "uk", "native"), "uk")).toBe("native");
    expect(languageLevel(withLanguage(draft, "de", null), "de")).toBeNull();
    expect(withLanguage(draft, "de", "C1").languages).toHaveLength(draft.languages.length);
  });

  it("adds skills once, trimmed, and ignores blanks and duplicates", () => {
    const added = withSkill(draft, "  Kafka ");
    expect(added.skills.at(-1)).toEqual({ name: "Kafka", level: NEW_SKILL_LEVEL });
    expect(withSkill(added, "kafka")).toBe(added);
    expect(withSkill(draft, "   ")).toBe(draft);
    const first = draft.skills[0]?.name ?? "";
    expect(withSkill(draft, first.toUpperCase())).toBe(draft);
  });

  it("removes a skill and changes its level", () => {
    const first = draft.skills[0]?.name ?? "";
    expect(withoutSkill(draft, first).skills.some((s) => s.name === first)).toBe(false);
    expect(withSkillLevel(draft, first, 5).skills[0]?.level).toBe(5);
  });
});
