import type {
  CandidateSkill,
  CoverLetter,
  LanguageSkill,
  SalaryRange,
  VacancyRequirements,
} from "@matchflow/shared";
import { relations, sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  real,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const seniorityEnum = pgEnum("seniority", ["intern", "junior", "mid", "senior", "lead"]);
export const remotePolicyEnum = pgEnum("remote_policy", ["onsite", "hybrid", "remote", "unknown"]);
export const recommendationEnum = pgEnum("recommendation", ["apply", "consider", "skip"]);
export const analysisStatusEnum = pgEnum("analysis_status", ["to_review", "shortlisted", "applied", "skipped"]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
};

export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  fullName: text("full_name").notNull(),
  headline: text("headline").notNull(),
  location: text("location").notNull(),
  seniority: seniorityEnum("seniority").notNull(),
  yearsOfExperience: real("years_of_experience").notNull(),
  skills: jsonb("skills").$type<CandidateSkill[]>().notNull(),
  languages: jsonb("languages").$type<LanguageSkill[]>().notNull(),
  remotePreference: remotePolicyEnum("remote_preference").notNull(),
  desiredSalary: jsonb("desired_salary").$type<SalaryRange>(),
  about: text("about").notNull().default(""),
  ...timestamps,
});

export const vacancies = pgTable(
  "vacancies",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    sourceUrl: text("source_url"),
    rawText: text("raw_text").notNull(),
    title: text("title").notNull(),
    company: text("company").notNull(),
    requirements: jsonb("requirements").$type<VacancyRequirements>().notNull(),
    ...timestamps,
  },
  (t) => [index("vacancies_profile_idx").on(t.profileId, t.createdAt)],
);

export const analyses = pgTable(
  "analyses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    vacancyId: uuid("vacancy_id")
      .notNull()
      .unique()
      .references(() => vacancies.id, { onDelete: "cascade" }),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    matchScore: integer("match_score").notNull(),
    matchedSkills: text("matched_skills").array().notNull(),
    missingSkills: text("missing_skills").array().notNull(),
    matchedNiceToHave: text("matched_nice_to_have").array().notNull(),
    redFlags: text("red_flags").array().notNull(),
    salaryEstimate: text("salary_estimate").notNull(),
    recommendation: recommendationEnum("recommendation").notNull(),
    status: analysisStatusEnum("status").notNull().default("to_review"),
    coverLetter: jsonb("cover_letter").$type<CoverLetter>(),
    webhookSentAt: timestamp("webhook_sent_at", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    index("analyses_profile_score_idx").on(t.profileId, t.matchScore),
    check("analyses_score_range", sql`${t.matchScore} between 0 and 100`),
  ],
);

export const profilesRelations = relations(profiles, ({ many }) => ({
  vacancies: many(vacancies),
  analyses: many(analyses),
}));

export const vacanciesRelations = relations(vacancies, ({ one }) => ({
  profile: one(profiles, { fields: [vacancies.profileId], references: [profiles.id] }),
  analysis: one(analyses, { fields: [vacancies.id], references: [analyses.vacancyId] }),
}));

export const analysesRelations = relations(analyses, ({ one }) => ({
  vacancy: one(vacancies, { fields: [analyses.vacancyId], references: [vacancies.id] }),
  profile: one(profiles, { fields: [analyses.profileId], references: [profiles.id] }),
}));
