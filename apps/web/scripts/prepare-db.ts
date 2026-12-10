/**
 * Runs before `next build` on Vercel (see vercel.json). With DATABASE_URL set it
 * applies the migrations, creates the demo profile and seeds the demo analyses
 * once; without it the app uses the in-memory store and there is nothing to do.
 * Run: pnpm --filter @matchflow/web db:prepare
 */
import { createDb, createRepository } from "@matchflow/db";
import { prepareDatabase } from "@matchflow/db/prepare";
import { seedDemoAnalyses } from "../lib/demo-seed";

const url = process.env.DATABASE_URL;
if (!url) {
  console.log("db:prepare: no DATABASE_URL, using the in-memory store");
} else {
  await prepareDatabase(url);
  const seeded = await seedDemoAnalyses(createRepository(createDb(url)));
  console.log(`db:prepare: migrations applied, demo profile ready, ${seeded} demo analyses seeded`);
}
