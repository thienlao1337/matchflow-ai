import { DEMO_PROFILE } from "@matchflow/shared";
import { describe, expect, it, vi } from "vitest";
import snapshot from "../data/demo-snapshot.json";
import { ApiRequestError, createApiClient } from "./api";

const offline = () => Promise.reject(new TypeError("Network request failed"));

describe("api client", () => {
  it("falls back to the bundled snapshot when the server is unreachable", async () => {
    const client = createApiClient({ baseUrl: "http://x", fetch: offline });
    const list = await client.listAnalyses();
    expect(list.source).toBe("demo");
    expect(list.data).toHaveLength(snapshot.length);

    const first = list.data[0];
    if (!first) throw new Error("fixture");
    const detail = await client.getAnalysis(first.vacancyId);
    expect(detail.data.requirements.title).toBe(first.title);
  });

  it("returns live data and builds the profile URL", async () => {
    const fetch = vi.fn(async () => Response.json({ data: [] }));
    const client = createApiClient({ baseUrl: "http://x", fetch });
    expect(await client.listAnalyses()).toEqual({ data: [], source: "api" });
    expect(fetch).toHaveBeenCalledWith(`http://x/api/analyses?profileId=${DEMO_PROFILE.id}`, expect.anything());
  });

  it("surfaces HTTP errors instead of hiding them behind demo data", async () => {
    const fetch = async () =>
      Response.json({ error: { code: "analysis_not_found", message: "Analysis not found" } }, { status: 404 });
    const client = createApiClient({ baseUrl: "http://x", fetch });
    await expect(client.getAnalysis("00000000-0000-4000-8000-000000000999")).rejects.toMatchObject({
      status: 404,
      code: "analysis_not_found",
    });
  });

  it("rejects responses that do not match the contract", async () => {
    const client = createApiClient({ baseUrl: "http://x", fetch: async () => Response.json({ data: [{ id: 1 }] }) });
    await expect(client.listAnalyses()).rejects.toThrow();
  });

  it("throws 404 for an unknown id in demo mode", async () => {
    const client = createApiClient({ baseUrl: "http://x", fetch: offline });
    await expect(client.getAnalysis("00000000-0000-4000-8000-000000000999")).rejects.toBeInstanceOf(ApiRequestError);
  });

  it("sends status changes to the shared endpoint", async () => {
    const fetch = vi.fn(async (_url: string, _init?: RequestInit) =>
      Response.json({ data: { ...snapshot[0], status: "shortlisted" } }),
    );
    const client = createApiClient({ baseUrl: "http://x", fetch });
    expect(await client.updateStatus("00000000-0000-4000-8000-000000000100", "shortlisted")).toEqual({
      data: "shortlisted",
      source: "api",
    });
    const [url, init] = fetch.mock.calls[0] ?? [];
    expect(url).toBe("http://x/api/analyses/00000000-0000-4000-8000-000000000100");
    expect(init?.method).toBe("PATCH");
  });

  it("keeps status changes local when offline", async () => {
    const client = createApiClient({ baseUrl: "http://x", fetch: offline });
    expect(await client.updateStatus("any", "skipped")).toEqual({ data: "skipped", source: "demo" });
  });
});
