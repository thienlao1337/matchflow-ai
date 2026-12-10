import {
  toListItem,
  type AnalysisStore,
  type CandidateProfile,
  type StoredAnalysis,
} from "@matchflow/shared";

/** In-memory AnalysisStore for demo mode and tests. Data lives for the process lifetime. */
export function createMemoryStore(seed: { profiles?: CandidateProfile[] } = {}): AnalysisStore {
  const profiles = new Map((seed.profiles ?? []).map((p) => [p.id, p]));
  const analyses = new Map<string, StoredAnalysis>();

  return {
    async listProfiles() {
      return [...profiles.values()];
    },
    async getProfile(id) {
      return profiles.get(id) ?? null;
    },
    async createProfile(input) {
      const profile = { ...input, id: crypto.randomUUID() };
      profiles.set(profile.id, profile);
      return profile;
    },
    async createProfileIfMissing(id, input) {
      if (profiles.has(id)) return false;
      profiles.set(id, { ...input, id });
      return true;
    },
    async updateProfile(id, patch) {
      const current = profiles.get(id);
      if (!current) return null;
      const updated = { ...current, ...patch };
      profiles.set(id, updated);
      return updated;
    },
    async saveAnalysis(input, result) {
      const stored: StoredAnalysis = {
        ...result,
        status: "to_review",
        vacancyText: input.text,
        vacancyId: crypto.randomUUID(),
        profileId: input.profileId,
        sourceUrl: input.sourceUrl ?? null,
        createdAt: new Date().toISOString(),
      };
      analyses.set(stored.vacancyId, stored);
      return stored;
    },
    async listAnalyses(profileId, limit = 50) {
      return [...analyses.values()]
        .filter((a) => a.profileId === profileId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, limit)
        .map(toListItem);
    },
    async listStoredAnalyses(profileId, limit = 50) {
      return [...analyses.values()]
        .filter((a) => a.profileId === profileId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, limit);
    },
    async getAnalysis(vacancyId) {
      return analyses.get(vacancyId) ?? null;
    },
    async updateStatus(vacancyId, status) {
      const current = analyses.get(vacancyId);
      if (!current) return null;
      const updated = { ...current, status };
      analyses.set(vacancyId, updated);
      return updated;
    },
  };
}
