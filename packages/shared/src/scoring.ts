import { HIGH_MATCH_THRESHOLD, LOW_MATCH_THRESHOLD } from "./constants";
import type {
  CandidateProfile,
  LanguageLevel,
  MatchAnalysis,
  Recommendation,
  SeniorityLevel,
  VacancyRequirements,
} from "./schemas";
import { normalizeSkill, uniqueSkills } from "./skills";

/**
 * The score is computed in code, not by the model. The LLM only extracts facts
 * from the posting; turning facts into a number is deterministic, testable and
 * immune to hallucinated scores. Lives in `shared` so the browser can re-run it
 * (what-if simulator) and explain it (score formula) without the AI SDK.
 */
export const SCORE_WEIGHTS = {
  mustHave: 70,
  niceToHave: 15,
  languages: 10,
  seniority: 5,
} as const;

export const RED_FLAG_PENALTY = 5;
export const MAX_RED_FLAG_PENALTY = 15;

export const LANGUAGE_ORDER: readonly LanguageLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2", "native"];
const SENIORITY_ORDER: readonly SeniorityLevel[] = ["intern", "junior", "mid", "senior", "lead"];

export type ScoreComponentKey = keyof typeof SCORE_WEIGHTS;

export interface ScoreComponent {
  key: ScoreComponentKey;
  weight: number;
  /** Credit earned, e.g. 2.5 of 3 must-haves (a level-1 skill counts half). */
  credit: number;
  total: number;
  /** weight × credit / total, unrounded. A component with nothing required scores full weight. */
  points: number;
}

export interface ScoreBreakdown {
  components: ScoreComponent[];
  redFlags: { count: number; perFlag: number; cap: number; points: number };
  raw: number;
  total: number;
}

function matchSkills(required: readonly string[], levels: ReadonlyMap<string, number>) {
  const matched: string[] = [];
  const missing: string[] = [];
  let credit = 0;
  for (const skill of uniqueSkills(required)) {
    const level = levels.get(normalizeSkill(skill));
    if (level === undefined) {
      missing.push(skill);
      continue;
    }
    matched.push(skill);
    credit += level <= 1 ? 0.5 : 1;
  }
  return { matched, missing, credit, total: matched.length + missing.length };
}

function languageCredit(profile: CandidateProfile, vacancy: VacancyRequirements) {
  const own = new Map(profile.languages.map((l) => [l.code.toLowerCase(), l.level]));
  let met = 0;
  for (const req of vacancy.languages) {
    const have = own.get(req.code.toLowerCase());
    if (have !== undefined && LANGUAGE_ORDER.indexOf(have) >= LANGUAGE_ORDER.indexOf(req.level)) met += 1;
  }
  return { credit: met, total: vacancy.languages.length };
}

function seniorityCredit(candidate: SeniorityLevel, required: SeniorityLevel): number {
  const gap = Math.abs(SENIORITY_ORDER.indexOf(candidate) - SENIORITY_ORDER.indexOf(required));
  return gap === 0 ? 1 : gap === 1 ? 0.5 : 0;
}

function component(key: ScoreComponentKey, credit: number, total: number): ScoreComponent {
  const weight = SCORE_WEIGHTS[key];
  return { key, weight, credit, total, points: total === 0 ? weight : (weight * credit) / total };
}

export function recommend(score: number): Recommendation {
  if (score >= HIGH_MATCH_THRESHOLD) return "apply";
  if (score >= LOW_MATCH_THRESHOLD) return "consider";
  return "skip";
}

function evaluate(profile: CandidateProfile, vacancy: VacancyRequirements) {
  const levels = new Map(profile.skills.map((s) => [normalizeSkill(s.name), s.level]));
  const must = matchSkills(vacancy.mustHaveSkills, levels);
  const nice = matchSkills(vacancy.niceToHaveSkills, levels);
  const lang = languageCredit(profile, vacancy);
  const components = [
    component("mustHave", must.credit, must.total),
    component("niceToHave", nice.credit, nice.total),
    component("languages", lang.credit, lang.total),
    component("seniority", seniorityCredit(profile.seniority, vacancy.seniority), 1),
  ];
  const redFlags = uniqueSkills(vacancy.redFlags);
  const penalty = Math.min(redFlags.length * RED_FLAG_PENALTY, MAX_RED_FLAG_PENALTY);
  const raw = components.reduce((sum, c) => sum + c.points, 0);
  const breakdown: ScoreBreakdown = {
    components,
    redFlags: { count: redFlags.length, perFlag: RED_FLAG_PENALTY, cap: MAX_RED_FLAG_PENALTY, points: -penalty },
    raw,
    total: Math.max(0, Math.min(100, Math.round(raw - penalty))),
  };
  return { breakdown, must, nice, redFlags };
}

/** Step-by-step numbers behind a score, for the "how is this calculated" view. */
export function explainScore(profile: CandidateProfile, vacancy: VacancyRequirements): ScoreBreakdown {
  return evaluate(profile, vacancy).breakdown;
}

export function scoreMatch(profile: CandidateProfile, vacancy: VacancyRequirements): MatchAnalysis {
  const { breakdown, must, nice, redFlags } = evaluate(profile, vacancy);
  return {
    matchScore: breakdown.total,
    matchedSkills: must.matched,
    missingSkills: must.missing,
    matchedNiceToHave: nice.matched,
    redFlags,
    salaryEstimate: vacancy.salaryEstimate,
    recommendation: recommend(breakdown.total),
  };
}
