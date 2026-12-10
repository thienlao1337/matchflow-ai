import { PGlite } from "@electric-sql/pglite";
import { DEMO_PROFILE } from "@matchflow/shared";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, describe, expect, it } from "vitest";
import { MIGRATIONS_FOLDER } from "../prepare";
import * as schema from "../schema";

describe("MIGRATIONS_FOLDER", () => {
  const client = new PGlite();
  const db = drizzle({ client, schema, casing: "snake_case" });
  afterAll(() => client.close());

  it("holds a journal the drizzle migrator applies, and re-running it is a no-op", async () => {
    await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
    await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });

    await db.insert(schema.profiles).values(DEMO_PROFILE).onConflictDoNothing();
    await db.insert(schema.profiles).values(DEMO_PROFILE).onConflictDoNothing();
    const rows = await db.select({ id: schema.profiles.id }).from(schema.profiles);
    expect(rows).toEqual([{ id: DEMO_PROFILE.id }]);
  });
});
