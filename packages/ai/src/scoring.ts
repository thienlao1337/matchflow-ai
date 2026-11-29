import {
  HIGH_MATCH_THRESHOLD,
  LOW_MATCH_THRESHOLD,
  normalizeSkill,
  uniqueSkills,
  type CandidateProfile,
  type LanguageLevel,
  type MatchAnalysis,
  type Recommendation,
  type SeniorityLevel,
  type VacancyRequirements,
} from "@matchflow/shared";

/**
 * The score is computed in code, not by the model. The LLM only extracts facts
 * from the posting; turning facts into a number is deterministic, testable and
 * immune to hallucinated scores.
 */
export const SCORE_WEIGHTS = {
  mustHave: 70,
  niceToHave: 15,
  languages: 10,
  seniority: 5,
} as const;

export const RED_FLAG_PENALTY = 5;
export const MAX_RED_FLAG_PENALTY = 15;

const LANGUAGE_ORDER: readonly LanguageLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2", "native"];
const SENIORITY_ORDER: readonly SeniorityLevel[] = ["intern", "junior", "mid", "senior", "lead"];

function ratio(hit: number, total: number): number {
  return total === 0 ? 1 : hit / total;
}

/** Splits required skills into matched/missing. A skill at level 1 counts half. */
function matchSkills(
  required: readonly string[],
  candidateLevels: ReadonlyMap<string, number>,
): { matched: string[]; missing: string[]; credit: number } {
  const matched: string[] = [];
  const missing: string[] = [];
  let credit = 0;
  for (const skill of uniqueSkills(required)) {
    const level = candidateLevels.get(normalizeSkill(skill));
    if (level === undefined) {
      missing.push(skill);
      continue;
    }
    matched.push(skill);
    credit += level <= 1 ? 0.5 : 1;
  }
  return { matched, missing, credit };
}

function languageFit(profile: CandidateProfile, vacancy: VacancyRequirements): number {
  if (vacancy.languages.length === 0) return 1;
  const own = new Map(profile.languages.map((l) => [l.code.toLowerCase(), l.level]));
  let met = 0;
  for (const req of vacancy.languages) {
    const have = own.get(req.code.toLowerCase());
    if (have !== undefined && LANGUAGE_ORDER.indexOf(have) >= LANGUAGE_ORDER.indexOf(req.level)) {
      met += 1;
    }
  }
  return met / vacancy.languages.length;
}

function seniorityFit(candidate: SeniorityLevel, required: SeniorityLevel): number {
  const gap = Math.abs(SENIORITY_ORDER.indexOf(candidate) - SENIORITY_ORDER.indexOf(required));
  if (gap === 0) return 1;
  if (gap === 1) return 0.5;
  return 0;
}

export function recommend(score: number): Recommendation {
  if (score >= HIGH_MATCH_THRESHOLD) return "apply";
  if (score >= LOW_MATCH_THRESHOLD) return "consider";
  return "skip";
}

export function scoreMatch(profile: CandidateProfile, vacancy: VacancyRequirements): MatchAnalysis {
  const levels = new Map(profile.skills.map((s) => [normalizeSkill(s.name), s.level]));
  const must = matchSkills(vacancy.mustHaveSkills, levels);
  const nice = matchSkills(vacancy.niceToHaveSkills, levels);
  const mustTotal = must.matched.length + must.missing.length;
  const niceTotal = nice.matched.length + nice.missing.length;

  const raw =
    SCORE_WEIGHTS.mustHave * ratio(must.credit, mustTotal) +
    SCORE_WEIGHTS.niceToHave * ratio(nice.credit, niceTotal) +
    SCORE_WEIGHTS.languages * languageFit(profile, vacancy) +
    SCORE_WEIGHTS.seniority * seniorityFit(profile.seniority, vacancy.seniority);

  const redFlags = uniqueSkills(vacancy.redFlags);
  const penalty = Math.min(redFlags.length * RED_FLAG_PENALTY, MAX_RED_FLAG_PENALTY);
  const matchScore = Math.max(0, Math.min(100, Math.round(raw - penalty)));

  return {
    matchScore,
    matchedSkills: must.matched,
    missingSkills: must.missing,
    matchedNiceToHave: nice.matched,
    redFlags,
    salaryEstimate: vacancy.salaryEstimate,
    recommendation: recommend(matchScore),
  };
}
