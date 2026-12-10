import type {
  AnalysisListItem,
  AnalysisStatus,
  AnalysisResult,
  CandidateProfile,
  CreateCandidateProfile,
  UpdateCandidateProfile,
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
  /** Creates the profile under the given id unless it exists; true if it was created now. */
  createProfileIfMissing(id: string, input: CreateCandidateProfile): Promise<boolean>;
  /** Applies the given fields; null when the profile doesn't exist. */
  updateProfile(id: string, patch: UpdateCandidateProfile): Promise<CandidateProfile | null>;
  saveAnalysis(input: VacancyInput, result: AnalysisResult): Promise<StoredAnalysis>;
  listAnalyses(profileId: string, limit?: number): Promise<AnalysisListItem[]>;
  /** Full analyses incl. requirements — the dashboard re-scores them client-side (what-if). */
  listStoredAnalyses(profileId: string, limit?: number): Promise<StoredAnalysis[]>;
  getAnalysis(vacancyId: string): Promise<StoredAnalysis | null>;
  updateStatus(vacancyId: string, status: AnalysisStatus): Promise<StoredAnalysis | null>;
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
    status: a.status,
    matchedSkills: a.analysis.matchedSkills,
    missingSkills: a.analysis.missingSkills,
    createdAt: a.createdAt,
  };
}
