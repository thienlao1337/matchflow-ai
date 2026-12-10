import {
  normalizeSkill,
  type CandidateProfile,
  type LanguageLevel,
  type UpdateCandidateProfile,
} from "@matchflow/shared";

/** The editable part of a profile, as the candidate sheet's edit form holds it. */
export type ProfileDraft = Required<UpdateCandidateProfile>;

/** Skills added in the form start at a solid middle level; the user can change it. */
export const NEW_SKILL_LEVEL = 3;

export function toDraft(p: CandidateProfile): ProfileDraft {
  return {
    fullName: p.fullName,
    headline: p.headline,
    location: p.location,
    seniority: p.seniority,
    yearsOfExperience: p.yearsOfExperience,
    skills: p.skills,
    languages: p.languages,
    about: p.about,
  };
}

export function languageLevel(draft: ProfileDraft, code: string): LanguageLevel | null {
  return draft.languages.find((l) => l.code === code)?.level ?? null;
}

/** Sets a language's level, adds it if missing, or removes it for null. */
export function withLanguage(draft: ProfileDraft, code: string, level: LanguageLevel | null): ProfileDraft {
  if (!level) return { ...draft, languages: draft.languages.filter((l) => l.code !== code) };
  const known = draft.languages.some((l) => l.code === code);
  const languages = known
    ? draft.languages.map((l) => (l.code === code ? { code, level } : l))
    : [...draft.languages, { code, level }];
  return { ...draft, languages };
}

/** Adds a skill unless it is blank or already listed (compared by normalised name). */
export function withSkill(draft: ProfileDraft, name: string): ProfileDraft {
  const trimmed = name.trim();
  const key = normalizeSkill(trimmed);
  if (!key || draft.skills.some((s) => normalizeSkill(s.name) === key)) return draft;
  return { ...draft, skills: [...draft.skills, { name: trimmed, level: NEW_SKILL_LEVEL }] };
}

export function withoutSkill(draft: ProfileDraft, name: string): ProfileDraft {
  return { ...draft, skills: draft.skills.filter((s) => s.name !== name) };
}

export function withSkillLevel(draft: ProfileDraft, name: string, level: number): ProfileDraft {
  return { ...draft, skills: draft.skills.map((s) => (s.name === name ? { ...s, level } : s)) };
}
