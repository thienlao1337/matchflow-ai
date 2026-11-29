import type {
  AnalysisResult,
  CandidateProfile,
  CreateCandidateProfile,
  VacancyInput,
} from "@matchflow/shared";
import { desc, eq } from "drizzle-orm";
import type { Database } from "./client";
import { analyses, profiles, vacancies } from "./schema";

type ProfileRow = typeof profiles.$inferSelect;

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

export function createRepository(db: Database) {
  return {
    async getProfile(id: string): Promise<CandidateProfile | null> {
      const [row] = await db.select().from(profiles).where(eq(profiles.id, id)).limit(1);
      return row ? toProfile(row) : null;
    },

    async createProfile(input: CreateCandidateProfile): Promise<CandidateProfile> {
      const [row] = await db.insert(profiles).values(input).returning();
      if (!row) throw new Error("Insert into profiles returned no row");
      return toProfile(row);
    },

    /**
     * neon-http has no interactive transactions; db.batch() sends both inserts
     * in one round trip and runs them atomically.
     */
    async saveAnalysis(input: VacancyInput, result: AnalysisResult, sentAt: Date | null) {
      const vacancyId = crypto.randomUUID();
      const { requirements, analysis, coverLetter } = result;
      await db.batch([
        db.insert(vacancies).values({
          id: vacancyId,
          profileId: input.profileId,
          sourceUrl: input.sourceUrl ?? null,
          rawText: input.text,
          title: requirements.title,
          company: requirements.company,
          requirements,
        }),
        db.insert(analyses).values({
          vacancyId,
          profileId: input.profileId,
          ...analysis,
          coverLetter,
          webhookSentAt: result.webhookSent ? sentAt : null,
        }),
      ]);
      return { vacancyId };
    },

    /** Dashboard list: latest analyses for a profile, newest first. */
    async listAnalyses(profileId: string, limit = 50) {
      return db
        .select({
          vacancyId: vacancies.id,
          title: vacancies.title,
          company: vacancies.company,
          sourceUrl: vacancies.sourceUrl,
          matchScore: analyses.matchScore,
          recommendation: analyses.recommendation,
          missingSkills: analyses.missingSkills,
          createdAt: analyses.createdAt,
        })
        .from(analyses)
        .innerJoin(vacancies, eq(vacancies.id, analyses.vacancyId))
        .where(eq(analyses.profileId, profileId))
        .orderBy(desc(analyses.createdAt))
        .limit(limit);
    },

    async getAnalysis(vacancyId: string) {
      return db.query.vacancies.findFirst({
        where: eq(vacancies.id, vacancyId),
        with: { analysis: true },
      });
    },
  };
}

export type Repository = ReturnType<typeof createRepository>;
