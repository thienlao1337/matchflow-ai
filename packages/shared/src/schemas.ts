import { z } from "zod";

/** Seniority levels used across profile, vacancy and analysis. */
export const SeniorityLevelSchema = z.enum(["intern", "junior", "mid", "senior", "lead"]);
export type SeniorityLevel = z.infer<typeof SeniorityLevelSchema>;

export const RemotePolicySchema = z.enum(["onsite", "hybrid", "remote", "unknown"]);
export type RemotePolicy = z.infer<typeof RemotePolicySchema>;

/** CEFR language level, e.g. German B2. */
export const LanguageLevelSchema = z.enum(["A1", "A2", "B1", "B2", "C1", "C2", "native"]);
export type LanguageLevel = z.infer<typeof LanguageLevelSchema>;

export const LanguageSkillSchema = z.object({
  /** ISO 639-1 code: "de", "en", ... */
  code: z.string().length(2),
  level: LanguageLevelSchema,
});
export type LanguageSkill = z.infer<typeof LanguageSkillSchema>;

export const SalaryRangeSchema = z.object({
  min: z.number().int().nonnegative(),
  max: z.number().int().nonnegative(),
  currency: z.string().length(3).default("EUR"),
});
export type SalaryRange = z.infer<typeof SalaryRangeSchema>;

// ---------------------------------------------------------------------------
// Candidate profile
// ---------------------------------------------------------------------------

export const CandidateSkillSchema = z.object({
  name: z.string().min(1),
  /** Self-assessed proficiency, 1 (basic) to 5 (expert). */
  level: z.number().int().min(1).max(5),
  years: z.number().nonnegative().optional(),
});
export type CandidateSkill = z.infer<typeof CandidateSkillSchema>;

export const CandidateProfileSchema = z.object({
  id: z.uuid(),
  fullName: z.string().min(1),
  headline: z.string().min(1),
  location: z.string().min(1),
  seniority: SeniorityLevelSchema,
  yearsOfExperience: z.number().nonnegative(),
  skills: z.array(CandidateSkillSchema).min(1),
  languages: z.array(LanguageSkillSchema),
  remotePreference: RemotePolicySchema,
  desiredSalary: SalaryRangeSchema.optional(),
  /** Short free-text summary used to personalise the cover letter. */
  about: z.string().max(2000).default(""),
});
export type CandidateProfile = z.infer<typeof CandidateProfileSchema>;

export const CreateCandidateProfileSchema = CandidateProfileSchema.omit({ id: true });
export type CreateCandidateProfile = z.infer<typeof CreateCandidateProfileSchema>;

/**
 * PATCH body for a profile: the fields the dashboard lets you edit, each optional.
 * Written out (not CreateCandidateProfileSchema.partial()) so `about`'s default
 * can't silently wipe the stored text, and bounded because the demo is public.
 */
export const UpdateCandidateProfileSchema = z
  .strictObject({
    fullName: z.string().trim().min(1).max(120),
    headline: z.string().trim().min(1).max(160),
    location: z.string().trim().min(1).max(120),
    seniority: SeniorityLevelSchema,
    yearsOfExperience: z.number().nonnegative().max(60),
    skills: z.array(CandidateSkillSchema.extend({ name: z.string().trim().min(1).max(40) })).min(1).max(40),
    languages: z.array(LanguageSkillSchema).max(10),
    about: z.string().max(2000),
  })
  .partial();
export type UpdateCandidateProfile = z.infer<typeof UpdateCandidateProfileSchema>;

// ---------------------------------------------------------------------------
// Vacancy
// ---------------------------------------------------------------------------

/** What the user submits: raw vacancy text, optionally with its source URL. */
export const VacancyInputSchema = z.object({
  profileId: z.uuid(),
  text: z.string().min(50, "Vacancy text is too short to analyse").max(30_000),
  sourceUrl: z.url().optional(),
});
export type VacancyInput = z.infer<typeof VacancyInputSchema>;

/**
 * What the LLM extracts from a vacancy text. Kept deliberately flat and free of
 * numeric range constraints so it maps cleanly onto provider structured-output
 * JSON Schema support; ranges are validated in code afterwards.
 */
export const VacancyRequirementsSchema = z.object({
  title: z.string().describe("Job title as written in the posting"),
  company: z.string().describe("Hiring company, or 'unknown'"),
  location: z.string().describe("City/country, or 'unknown'"),
  remotePolicy: RemotePolicySchema,
  seniority: SeniorityLevelSchema.describe("Best guess of the expected seniority"),
  mustHaveSkills: z
    .array(z.string())
    .describe("Hard requirements: technologies/skills explicitly required"),
  niceToHaveSkills: z
    .array(z.string())
    .describe("Optional skills: 'nice to have', 'von Vorteil', 'wünschenswert'"),
  languages: z.array(LanguageSkillSchema).describe("Required spoken languages"),
  salary: SalaryRangeSchema.nullable().describe("Salary range if stated, otherwise null"),
  salaryEstimate: z
    .string()
    .describe("Short human-readable salary estimate for this role in its market"),
  redFlags: z
    .array(z.string())
    .describe("Warning signs: unrealistic requirements, unpaid trial work, vague tasks, etc."),
  summary: z.string().describe("Two-sentence summary of the role"),
});
export type VacancyRequirements = z.infer<typeof VacancyRequirementsSchema>;

// ---------------------------------------------------------------------------
// Analysis
// ---------------------------------------------------------------------------

export const RecommendationSchema = z.enum(["apply", "consider", "skip"]);
export type Recommendation = z.infer<typeof RecommendationSchema>;

export const MatchAnalysisSchema = z.object({
  matchScore: z.number().int().min(0).max(100),
  matchedSkills: z.array(z.string()),
  missingSkills: z.array(z.string()),
  matchedNiceToHave: z.array(z.string()),
  redFlags: z.array(z.string()),
  salaryEstimate: z.string(),
  recommendation: RecommendationSchema,
});
export type MatchAnalysis = z.infer<typeof MatchAnalysisSchema>;

/** "sie": classic formal letter. "du": modern tone common at start-ups and agencies. */
export const LetterStyleSchema = z.enum(["sie", "du"]);
export type LetterStyle = z.infer<typeof LetterStyleSchema>;

export const CoverLetterSchema = z.object({
  language: z.literal("de"),
  style: LetterStyleSchema.default("sie"),
  subject: z.string().describe("Betreffzeile, e.g. 'Bewerbung als Frontend Developer (m/w/d)'"),
  body: z.string().describe("Full Anschreiben body in German, 180-280 words, in the requested form of address"),
});
export type CoverLetter = z.infer<typeof CoverLetterSchema>;

export const AnalysisResultSchema = z.object({
  requirements: VacancyRequirementsSchema,
  analysis: MatchAnalysisSchema,
  coverLetter: CoverLetterSchema.nullable(),
  webhookSent: z.boolean(),
});
export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;

// ---------------------------------------------------------------------------
// Webhook
// ---------------------------------------------------------------------------

export const HighMatchWebhookPayloadSchema = z.object({
  event: z.literal("match.high"),
  profileId: z.uuid(),
  vacancyTitle: z.string(),
  company: z.string(),
  matchScore: z.number().int().min(0).max(100),
  sourceUrl: z.url().optional(),
  sentAt: z.iso.datetime(),
});
export type HighMatchWebhookPayload = z.infer<typeof HighMatchWebhookPayloadSchema>;

// ---------------------------------------------------------------------------
// Persisted views (JSON-safe: dates are ISO strings, so web and mobile share them)
// ---------------------------------------------------------------------------

/** Where the vacancy sits in the user's application pipeline (board columns). */
export const AnalysisStatusSchema = z.enum(["to_review", "shortlisted", "applied", "skipped"]);
export type AnalysisStatus = z.infer<typeof AnalysisStatusSchema>;
export const ANALYSIS_STATUSES = AnalysisStatusSchema.options;

export const UpdateAnalysisStatusSchema = z.object({ status: AnalysisStatusSchema });

export const StoredAnalysisSchema = AnalysisResultSchema.extend({
  status: AnalysisStatusSchema,
  /** The posting as submitted; the UI marks it up (highlighter / red pen). */
  vacancyText: z.string(),
  vacancyId: z.uuid(),
  profileId: z.uuid(),
  sourceUrl: z.string().nullable(),
  createdAt: z.iso.datetime(),
});
export type StoredAnalysis = z.infer<typeof StoredAnalysisSchema>;

export const AnalysisListItemSchema = z.object({
  vacancyId: z.uuid(),
  title: z.string(),
  company: z.string(),
  location: z.string(),
  sourceUrl: z.string().nullable(),
  matchScore: z.number().int().min(0).max(100),
  recommendation: RecommendationSchema,
  status: AnalysisStatusSchema,
  matchedSkills: z.array(z.string()),
  missingSkills: z.array(z.string()),
  createdAt: z.iso.datetime(),
});
export type AnalysisListItem = z.infer<typeof AnalysisListItemSchema>;

export const ApiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    issues: z.array(z.object({ path: z.string(), message: z.string() })).optional(),
  }),
});
export type ApiError = z.infer<typeof ApiErrorSchema>;

// ---------------------------------------------------------------------------
// Pipeline trace (real per-step timings returned by POST /api/analyses)
// ---------------------------------------------------------------------------

export const PipelineStepSchema = z.enum(["extract", "redFlags", "score", "letter"]);
export type PipelineStep = z.infer<typeof PipelineStepSchema>;

export const PipelineTraceSchema = z.array(
  z.object({ step: PipelineStepSchema, ms: z.number().nonnegative(), skipped: z.boolean() }),
);
export type PipelineTrace = z.infer<typeof PipelineTraceSchema>;

export const CreatedAnalysisResponseSchema = z.object({
  data: StoredAnalysisSchema,
  trace: PipelineTraceSchema,
});
