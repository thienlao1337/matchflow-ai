import {
  AnalysisListItemSchema,
  ApiErrorSchema,
  DEMO_PROFILE,
  DEMO_VACANCIES,
  StoredAnalysisSchema,
} from "@matchflow/shared";
import { beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";
import * as analysisById from "./analyses/[id]/route";
import * as analyses from "./analyses/route";
import * as health from "./health/route";
import * as profiles from "./profiles/route";

beforeAll(() => {
  delete process.env.DATABASE_URL;
  delete process.env.ANTHROPIC_API_KEY;
});

const post = (body: unknown) =>
  new Request("http://test/api/analyses", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

const params = (id: string) => ({ params: Promise.resolve({ id }) });

describe("API in demo mode", () => {
  it("reports memory storage and offline analyzer", async () => {
    const res = await health.GET();
    expect(await res.json()).toEqual({ status: "ok", storage: "memory", analyzer: "offline" });
  });

  it("lists the seeded demo analyses", async () => {
    const res = await analyses.GET(new Request(`http://test/api/analyses?profileId=${DEMO_PROFILE.id}`));
    expect(res.status).toBe(200);
    const { data } = z.object({ data: z.array(AnalysisListItemSchema) }).parse(await res.json());
    expect(data).toHaveLength(DEMO_VACANCIES.length);
  });

  it("creates an analysis and returns it by id", async () => {
    const [vacancy] = DEMO_VACANCIES;
    if (!vacancy) throw new Error("fixture");
    const res = await analyses.POST(post({ profileId: DEMO_PROFILE.id, ...vacancy }));
    expect(res.status).toBe(201);
    const { data } = z.object({ data: StoredAnalysisSchema }).parse(await res.json());
    expect(data.analysis.recommendation).toBe("apply");
    expect(data.coverLetter?.body).toContain("Sehr geehrte");

    const byId = await analysisById.GET(new Request("http://test"), params(data.vacancyId));
    expect(StoredAnalysisSchema.parse((await byId.json()).data)).toEqual(data);
  });

  it("returns 422 with field issues for invalid input", async () => {
    const res = await analyses.POST(post({ profileId: "nope", text: "short" }));
    expect(res.status).toBe(422);
    const body = ApiErrorSchema.parse(await res.json());
    expect(body.error.issues?.map((i) => i.path)).toEqual(["profileId", "text"]);
  });

  it("returns 400 for malformed JSON", async () => {
    const res = await analyses.POST(post("{not json"));
    expect(res.status).toBe(400);
    expect(ApiErrorSchema.parse(await res.json()).error.code).toBe("invalid_json");
  });

  it("returns 404 for an unknown profile", async () => {
    const res = await analyses.POST(
      post({ profileId: "00000000-0000-4000-8000-00000000ffff", text: "x".repeat(80) }),
    );
    expect(res.status).toBe(404);
    expect(ApiErrorSchema.parse(await res.json()).error.code).toBe("profile_not_found");
  });

  it("validates path params and query params", async () => {
    expect((await analysisById.GET(new Request("http://test"), params("123"))).status).toBe(400);
    expect((await analyses.GET(new Request("http://test/api/analyses"))).status).toBe(422);
  });

  it("creates a profile", async () => {
    const { id: _id, ...input } = DEMO_PROFILE;
    const res = await profiles.POST(
      new Request("http://test/api/profiles", { method: "POST", body: JSON.stringify(input) }),
    );
    expect(res.status).toBe(201);
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
  });
});
