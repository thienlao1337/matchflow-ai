import type {
  AnalysisListItem,
  AnalysisStore,
  CandidateProfile,
  StoredAnalysis,
  VacancyRequirements,
} from "@matchflow/shared";
import { desc, eq } from "drizzle-orm";
import type { Database } from "./client";
import { analyses, profiles, vacancies } from "./schema";

type ProfileRow = typeof profiles.$inferSelect;
type AnalysisRow = typeof analyses.$inferSelect;

function toProfile(row: ProfileRow): CandidateProfile {
  return {
    id: row.id,
    fullName: row.fullName,
    headline: row.headline,
    location: row.location,
    seniority: row.seniority,
    yearsOfExperience: row.yearsOfExperience,
    skills: row.skills,
    languages: row.languages,
    remotePreference: row.remotePreference,
    ...(row.desiredSalary ? { desiredSalary: row.desiredSalary } : {}),
    about: row.about,
  };
}

function toStored(
  vacancy: { id: string; sourceUrl: string | null; rawText: string; requirements: VacancyRequirements },
  row: AnalysisRow,
): StoredAnalysis {
  return {
    vacancyId: vacancy.id,
    profileId: row.profileId,
    sourceUrl: vacancy.sourceUrl,
    vacancyText: vacancy.rawText,
    requirements: vacancy.requirements,
    analysis: {
      matchScore: row.matchScore,
      matchedSkills: row.matchedSkills,
      missingSkills: row.missingSkills,
      matchedNiceToHave: row.matchedNiceToHave,
      redFlags: row.redFlags,
      salaryEstimate: row.salaryEstimate,
      recommendation: row.recommendation,
    },
    status: row.status,
    coverLetter: row.coverLetter,
    webhookSent: row.webhookSentAt !== null,
    createdAt: row.createdAt.toISOString(),
  };
}

export function createRepository(db: Database): AnalysisStore {
  return {
    async listProfiles() {
      const rows = await db.select().from(profiles).orderBy(desc(profiles.createdAt));
      return rows.map(toProfile);
    },

    async getProfile(id) {
      const [row] = await db.select().from(profiles).where(eq(profiles.id, id)).limit(1);
      return row ? toProfile(row) : null;
    },

    async createProfile(input) {
      const [row] = await db.insert(profiles).values(input).returning();
      if (!row) throw new Error("Insert into profiles returned no row");
      return toProfile(row);
    },

    async createProfileIfMissing(id, input) {
      const rows = await db.insert(profiles).values({ ...input, id }).onConflictDoNothing().returning({ id: profiles.id });
      return rows.length > 0;
    },

    async updateProfile(id, patch) {
      if (Object.keys(patch).length === 0) return this.getProfile(id);
      const [row] = await db.update(profiles).set(patch).where(eq(profiles.id, id)).returning();
      return row ? toProfile(row) : null;
    },

    /**
     * neon-http has no interactive transactions; db.batch() sends both inserts
     * in one round trip and runs them atomically.
     */
    async saveAnalysis(input, result) {
      const vacancyId = crypto.randomUUID();
      const { requirements, analysis, coverLetter } = result;
      const now = new Date();
      const [, inserted] = await db.batch([
        db.insert(vacancies).values({
          id: vacancyId,
          profileId: input.profileId,
          sourceUrl: input.sourceUrl ?? null,
          rawText: input.text,
          title: requirements.title,
          company: requirements.company,
          requirements,
        }),
        db
          .insert(analyses)
          .values({
            vacancyId,
            profileId: input.profileId,
            ...analysis,
            coverLetter,
            webhookSentAt: result.webhookSent ? now : null,
          })
          .returning(),
      ]);
      const row = inserted[0];
      if (!row) throw new Error("Insert into analyses returned no row");
      return toStored({ id: vacancyId, sourceUrl: input.sourceUrl ?? null, rawText: input.text, requirements }, row);
    },

    async listAnalyses(profileId, limit = 50): Promise<AnalysisListItem[]> {
      const rows = await db
        .select({
          vacancyId: vacancies.id,
          title: vacancies.title,
          company: vacancies.company,
          requirements: vacancies.requirements,
          sourceUrl: vacancies.sourceUrl,
          matchScore: analyses.matchScore,
          recommendation: analyses.recommendation,
          status: analyses.status,
          matchedSkills: analyses.matchedSkills,
          missingSkills: analyses.missingSkills,
          createdAt: analyses.createdAt,
        })
        .from(analyses)
        .innerJoin(vacancies, eq(vacancies.id, analyses.vacancyId))
        .where(eq(analyses.profileId, profileId))
        .orderBy(desc(analyses.createdAt))
        .limit(limit);
      return rows.map(({ requirements, createdAt, ...r }) => ({
        ...r,
        location: requirements.location,
        createdAt: createdAt.toISOString(),
      }));
    },

    async listStoredAnalyses(profileId, limit = 50) {
      const rows = await db.query.vacancies.findMany({
        where: eq(vacancies.profileId, profileId),
        with: { analysis: true },
        orderBy: desc(vacancies.createdAt),
        limit,
      });
      return rows.flatMap((v) => (v.analysis ? [toStored(v, v.analysis)] : []));
    },

    async updateStatus(vacancyId, status) {
      const [row] = await db.update(analyses).set({ status }).where(eq(analyses.vacancyId, vacancyId)).returning();
      if (!row) return null;
      const [vacancy] = await db.select().from(vacancies).where(eq(vacancies.id, vacancyId)).limit(1);
      return vacancy ? toStored(vacancy, row) : null;
    },

    async getAnalysis(vacancyId) {
      const vacancy = await db.query.vacancies.findFirst({
        where: eq(vacancies.id, vacancyId),
        with: { analysis: true },
      });
      if (!vacancy?.analysis) return null;
      return toStored(vacancy, vacancy.analysis);
    },
  };
}
