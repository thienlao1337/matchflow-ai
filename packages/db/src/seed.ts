import { DEMO_PROFILE } from "@matchflow/shared";
import { createDb } from "./client";
import { profiles } from "./schema";

/** Inserts the demo profile with its fixed id, so the web and mobile demo links work against Postgres too. */
const db = createDb();
await db.insert(profiles).values(DEMO_PROFILE).onConflictDoNothing();
console.log(`Seeded profile ${DEMO_PROFILE.id}`);
