import type {
  AnalysisListItem,
  AnalysisResult,
  CandidateProfile,
  CreateCandidateProfile,
  StoredAnalysis,
  VacancyInput,
} from "./schemas";

/**
 * Persistence port. Implemented by Postgres (packages/db/src/repository.ts)
 * and by an in-memory store (packages/db/src/memory.ts) for demo mode and tests.
 */
export interface AnalysisStore {
  listProfiles(): Promise<CandidateProfile[]>;
  getProfile(id: string): Promise<CandidateProfile | null>;
  createProfile(input: CreateCandidateProfile): Promise<CandidateProfile>;
  saveAnalysis(input: VacancyInput, result: AnalysisResult): Promise<StoredAnalysis>;
  listAnalyses(profileId: string, limit?: number): Promise<AnalysisListItem[]>;
  getAnalysis(vacancyId: string): Promise<StoredAnalysis | null>;
}

export function toListItem(a: StoredAnalysis): AnalysisListItem {
  return {
    vacancyId: a.vacancyId,
    title: a.requirements.title,
    company: a.requirements.company,
    location: a.requirements.location,
    sourceUrl: a.sourceUrl,
    matchScore: a.analysis.matchScore,
    recommendation: a.analysis.recommendation,
    matchedSkills: a.analysis.matchedSkills,
    missingSkills: a.analysis.missingSkills,
    createdAt: a.createdAt,
  };
}
