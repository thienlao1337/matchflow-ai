import { readFileSync } from "node:fs";
import { StoredAnalysisSchema } from "@matchflow/shared";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { SNAPSHOT_PATH, buildSnapshot } from "./demo-snapshot";

describe("mobile demo snapshot", () => {
  it("is in sync with the web demo seed (run demo:snapshot if this fails)", async () => {
    const onDisk = z.array(StoredAnalysisSchema).parse(JSON.parse(readFileSync(SNAPSHOT_PATH, "utf8")));
    expect(onDisk).toEqual(await buildSnapshot());
  });
});
