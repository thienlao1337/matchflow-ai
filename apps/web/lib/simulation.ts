import {
  normalizeSkill,
  scoreMatch,
  type CandidateProfile,
  type LanguageLevel,
  type MatchAnalysis,
  type StoredAnalysis,
} from "@matchflow/shared";

/** What-if edits on top of the stored profile. Never persisted. */
export interface Simulation {
  /** Normalised names of profile skills switched off. */
  disabled: ReadonlySet<string>;
  /** Skills switched on that the profile doesn't have (suggested or typed). */
  added: readonly string[];
  /** German level override; null keeps the profile's own level. */
  german: LanguageLevel | null;
}

export const NO_SIMULATION: Simulation = { disabled: new Set(), added: [], german: null };

export type SimulationAction =
  | { type: "toggleOwn"; skill: string }
  | { type: "toggleAdded"; skill: string }
  | { type: "setGerman"; level: LanguageLevel | null }
  | { type: "reset" };

export function simulationReducer(state: Simulation, action: SimulationAction): Simulation {
  switch (action.type) {
    case "toggleOwn": {
      const key = normalizeSkill(action.skill);
      const disabled = new Set(state.disabled);
      if (!disabled.delete(key)) disabled.add(key);
      return { ...state, disabled };
    }
    case "toggleAdded": {
      const key = normalizeSkill(action.skill);
      if (!key) return state;
      const exists = state.added.some((s) => normalizeSkill(s) === key);
      return {
        ...state,
        added: exists ? state.added.filter((s) => normalizeSkill(s) !== key) : [...state.added, action.skill.trim()],
      };
    }
    case "setGerman":
      return { ...state, german: action.level };
    case "reset":
      return NO_SIMULATION;
  }
}

export function isSimulating(sim: Simulation): boolean {
  return sim.disabled.size > 0 || sim.added.length > 0 || sim.german !== null;
}

/** Added skills count as a solid level 3 — enough for a full match, not "expert". */
export function applySimulation(profile: CandidateProfile, sim: Simulation): CandidateProfile {
  if (!isSimulating(sim)) return profile;
  const own = profile.skills.filter((s) => !sim.disabled.has(normalizeSkill(s.name)));
  const ownKeys = new Set(own.map((s) => normalizeSkill(s.name)));
  const added = sim.added.filter((s) => !ownKeys.has(normalizeSkill(s))).map((name) => ({ name, level: 3 }));
  const languages = sim.german
    ? [...profile.languages.filter((l) => l.code !== "de"), { code: "de", level: sim.german }]
    : profile.languages;
  return { ...profile, skills: [...own, ...added], languages };
}

/** Missing must-haves across active vacancies, most frequent first — the obvious things to try. */
export function suggestedSkills(analyses: readonly StoredAnalysis[], profile: CandidateProfile, limit = 6): string[] {
  const own = new Set(profile.skills.map((s) => normalizeSkill(s.name)));
  const counts = new Map<string, { skill: string; count: number }>();
  for (const a of analyses) {
    if (a.status === "skipped") continue;
    for (const skill of a.requirements.mustHaveSkills) {
      const key = normalizeSkill(skill);
      if (own.has(key)) continue;
      const entry = counts.get(key) ?? { skill, count: 0 };
      entry.count += 1;
      counts.set(key, entry);
    }
  }
  return [...counts.values()]
    .sort((a, b) => b.count - a.count || a.skill.localeCompare(b.skill))
    .slice(0, limit)
    .map((e) => e.skill);
}

export interface ScoredAnalysis {
  stored: StoredAnalysis;
  analysis: MatchAnalysis;
  /** Simulated score minus the score for the real profile. */
  delta: number;
}

export function rescore(
  analyses: readonly StoredAnalysis[],
  profile: CandidateProfile,
  simulated: CandidateProfile,
): ScoredAnalysis[] {
  return analyses.map((stored) => {
    const analysis = scoreMatch(simulated, stored.requirements);
    const base = simulated === profile ? analysis : scoreMatch(profile, stored.requirements);
    return { stored, analysis, delta: analysis.matchScore - base.matchScore };
  });
}
