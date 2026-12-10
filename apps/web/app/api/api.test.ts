import {
  AnalysisListItemSchema,
  ApiErrorSchema,
  DEMO_PROFILE,
  DEMO_VACANCIES,
  CoverLetterSchema,
  CreatedAnalysisResponseSchema,
  StoredAnalysisSchema,
  VACANCY_PRESETS,
} from "@matchflow/shared";
import { beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";
import * as letterRoute from "./analyses/[id]/letter/route";
import * as analysisById from "./analyses/[id]/route";
import * as webhookTest from "./analyses/[id]/webhook-test/route";
import * as analyses from "./analyses/route";
import * as health from "./health/route";
import * as profileById from "./profiles/[id]/route";
import * as profiles from "./profiles/route";

beforeAll(() => {
  delete process.env.DATABASE_URL;
  delete process.env.ANTHROPIC_API_KEY;
  delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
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
    const { data, trace } = CreatedAnalysisResponseSchema.parse(await res.json());
    expect(trace.map((t) => t.step)).toEqual(["extract", "redFlags", "score", "letter"]);
    expect(data.status).toBe("to_review");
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

  it("edits only the given profile fields and rejects bad or unknown ones", async () => {
    const { id: _id, ...input } = DEMO_PROFILE;
    const created = await profiles.POST(
      new Request("http://test/api/profiles", { method: "POST", body: JSON.stringify(input) }),
    );
    const { data } = z.object({ data: z.object({ id: z.uuid() }) }).parse(await created.json());
    const patch = (body: unknown, id = data.id) =>
      profileById.PATCH(new Request("http://test", { method: "PATCH", body: JSON.stringify(body) }), params(id));

    const res = await patch({ fullName: "  Ivan Kucher ", seniority: "junior", yearsOfExperience: 1 });
    expect(res.status).toBe(200);
    const updated = z.object({ data: z.record(z.string(), z.unknown()) }).parse(await res.json()).data;
    expect(updated).toMatchObject({ fullName: "Ivan Kucher", seniority: "junior", yearsOfExperience: 1 });
    expect(updated.about).toBe(DEMO_PROFILE.about);
    expect(updated.skills).toEqual(DEMO_PROFILE.skills);

    expect((await patch({ skills: [] })).status).toBe(422);
    expect((await patch({ role: "admin" })).status).toBe(422);
    expect((await patch({ fullName: "X" }, "00000000-0000-4000-8000-0000000000ff")).status).toBe(404);
    expect((await patch({ fullName: "X" }, DEMO_PROFILE.id)).status).toBe(403);
  });

  describe("per-analysis actions", () => {
    async function create(text: string) {
      const res = await analyses.POST(post({ profileId: DEMO_PROFILE.id, text }));
      return CreatedAnalysisResponseSchema.parse(await res.json()).data;
    }

    it("moves an analysis between board columns", async () => {
      const created = await create(VACANCY_PRESETS.ideal.text);
      const patch = (body: unknown) =>
        analysisById.PATCH(
          new Request("http://test", { method: "PATCH", body: JSON.stringify(body) }),
          params(created.vacancyId),
        );
      const res = await patch({ status: "applied" });
      expect(StoredAnalysisSchema.parse((await res.json()).data).status).toBe("applied");
      expect((await patch({ status: "archived" })).status).toBe(422);
    });

    it("writes the letter in du style on demand and keeps sie as stored", async () => {
      const created = await create(VACANCY_PRESETS.ideal.text);
      const get = async (style: string) =>
        letterRoute.GET(new Request(`http://test?style=${style}`), params(created.vacancyId));
      const du = CoverLetterSchema.parse((await (await get("du")).json()).data);
      expect(du.style).toBe("du");
      expect(du.body).toMatch(/^Hallo /);
      const sie = CoverLetterSchema.parse((await (await get("sie")).json()).data);
      expect(sie).toEqual(created.coverLetter);
    });

    it("dry-runs the webhook without a configured URL", async () => {
      const created = await create(VACANCY_PRESETS.ideal.text);
      const res = await webhookTest.POST(new Request("http://test", { method: "POST" }), params(created.vacancyId));
      const body = await res.json();
      expect(body.data).toMatchObject({ mode: "dry_run", delivered: false, payload: { event: "match.high" } });
    });

    it("refuses the webhook below the threshold", async () => {
      const created = await create(VACANCY_PRESETS.mismatch.text);
      const res = await webhookTest.POST(new Request("http://test", { method: "POST" }), params(created.vacancyId));
      expect(res.status).toBe(409);
    });
  });
});
