CREATE TYPE "public"."recommendation" AS ENUM('apply', 'consider', 'skip');--> statement-breakpoint
CREATE TYPE "public"."remote_policy" AS ENUM('onsite', 'hybrid', 'remote', 'unknown');--> statement-breakpoint
CREATE TYPE "public"."seniority" AS ENUM('intern', 'junior', 'mid', 'senior', 'lead');--> statement-breakpoint
CREATE TABLE "analyses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"vacancy_id" uuid NOT NULL,
	"profile_id" uuid NOT NULL,
	"match_score" integer NOT NULL,
	"matched_skills" text[] NOT NULL,
	"missing_skills" text[] NOT NULL,
	"matched_nice_to_have" text[] NOT NULL,
	"red_flags" text[] NOT NULL,
	"salary_estimate" text NOT NULL,
	"recommendation" "recommendation" NOT NULL,
	"cover_letter" jsonb,
	"webhook_sent_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "analyses_vacancy_id_unique" UNIQUE("vacancy_id"),
	CONSTRAINT "analyses_score_range" CHECK ("analyses"."match_score" between 0 and 100)
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"full_name" text NOT NULL,
	"headline" text NOT NULL,
	"location" text NOT NULL,
	"seniority" "seniority" NOT NULL,
	"years_of_experience" real NOT NULL,
	"skills" jsonb NOT NULL,
	"languages" jsonb NOT NULL,
	"remote_preference" "remote_policy" NOT NULL,
	"desired_salary" jsonb,
	"about" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "vacancies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"profile_id" uuid NOT NULL,
	"source_url" text,
	"raw_text" text NOT NULL,
	"title" text NOT NULL,
	"company" text NOT NULL,
	"requirements" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "analyses" ADD CONSTRAINT "analyses_vacancy_id_vacancies_id_fk" FOREIGN KEY ("vacancy_id") REFERENCES "public"."vacancies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "analyses" ADD CONSTRAINT "analyses_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vacancies" ADD CONSTRAINT "vacancies_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "analyses_profile_score_idx" ON "analyses" USING btree ("profile_id","match_score");--> statement-breakpoint
CREATE INDEX "vacancies_profile_idx" ON "vacancies" USING btree ("profile_id","created_at");