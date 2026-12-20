import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";

const migrationsDir = fileURLToPath(new URL("../../drizzle", import.meta.url));

describe("SQL migrations", () => {
  const pg = new PGlite();
  afterAll(() => pg.close());

  // PGlite boots Postgres in WASM; on a cold CI runner that alone can take several seconds.
  it("apply cleanly on a fresh Postgres and enforce constraints", { timeout: 30_000 }, async () => {
    for (const file of readdirSync(migrationsDir).filter((f) => f.endsWith(".sql")).sort()) {
      const sql = readFileSync(join(migrationsDir, file), "utf8");
      for (const stmt of sql.split("--> statement-breakpoint")) await pg.exec(stmt);
    }

    const { rows } = await pg.query<{ id: string }>(
      `insert into profiles (full_name, headline, location, seniority, years_of_experience, skills, languages, remote_preference)
       values ('A', 'Dev', 'Berlin', 'mid', 4, '[]', '[]', 'hybrid') returning id`,
    );
    const profileId = rows[0]?.id;
    const { rows: v } = await pg.query<{ id: string }>(
      `insert into vacancies (profile_id, raw_text, title, company, requirements)
       values ($1, 'text', 'Dev', 'ACME', '{}') returning id`,
      [profileId],
    );
    const insertAnalysis = (score: number) =>
      pg.query(
        `insert into analyses (vacancy_id, profile_id, match_score, matched_skills, missing_skills,
           matched_nice_to_have, red_flags, salary_estimate, recommendation)
         values ($1, $2, $3, '{}', '{}', '{}', '{}', 'n/a', 'apply')`,
        [v[0]?.id, profileId, score],
      );

    await expect(insertAnalysis(101)).rejects.toThrow(/analyses_score_range/);
    await insertAnalysis(90);
    await expect(insertAnalysis(80)).rejects.toThrow(/unique/i);
    const { rows: status } = await pg.query<{ status: string }>("select status from analyses");
    expect(status[0]?.status).toBe("to_review");
  });
});
