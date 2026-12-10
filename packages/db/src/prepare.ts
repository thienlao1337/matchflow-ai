import { DEMO_PROFILE } from "@matchflow/shared";
import { fileURLToPath } from "node:url";
import { migrate } from "drizzle-orm/neon-http/migrator";
import { createDb } from "./client";
import { profiles } from "./schema";

/** The generated SQL migrations (drizzle/), applied in journal order. */
export const MIGRATIONS_FOLDER = fileURLToPath(new URL("../drizzle", import.meta.url));

/**
 * Brings a Postgres database up to date and makes sure the demo profile exists
 * with its fixed id. Idempotent: safe to run on every deploy.
 */
export async function prepareDatabase(url: string): Promise<void> {
  const db = createDb(url);
  await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
  await db.insert(profiles).values(DEMO_PROFILE).onConflictDoNothing();
}
