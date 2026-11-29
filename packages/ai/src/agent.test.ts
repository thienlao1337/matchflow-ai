import { describe, expect, it, vi } from "vitest";
import { profile, requirements, scriptedModel } from "./__fixtures__";
import { runMatchAgent } from "./agent";

describe("runMatchAgent", () => {
  it("runs the tool chain and returns typed results from tool state", async () => {
    const letter = { language: "de", subject: "Bewerbung", body: "Sehr geehrte Damen und Herren, ..." };
    // Agent steps and the nested cover-letter call share one mock, so the
    // letter JSON is consumed by draft_cover_letter between steps 3 and 4.
    const model = scriptedModel([
      { toolCalls: [{ name: "get_candidate_profile" }] },
      { toolCalls: [{ name: "save_requirements", input: requirements }] },
      { toolCalls: [{ name: "score_match" }] },
      { toolCalls: [{ name: "draft_cover_letter" }] },
      { text: JSON.stringify(letter) },
      { toolCalls: [{ name: "notify_high_match" }] },
      { text: "Starkes Match (93/100) – Bewerbung empfohlen." },
    ]);
    const fetch = vi.fn(async () => new Response(null, { status: 204 }));

    const run = await runMatchAgent(
      { model, loadProfile: async () => profile, webhookUrl: "https://hooks.example.com/x", fetch },
      { profileId: profile.id, text: "Mobile Developer gesucht ..." },
    );

    expect(run.toolCalls).toEqual([
      "get_candidate_profile",
      "save_requirements",
      "score_match",
      "draft_cover_letter",
      "notify_high_match",
    ]);
    expect(run.analysis.matchScore).toBe(93);
    expect(run.coverLetter?.subject).toBe("Bewerbung");
    expect(run.webhookSent).toBe(true);
    expect(run.summary).toContain("93/100");
  });

  it("fails loudly when the model never scores the vacancy", async () => {
    const model = scriptedModel([{ text: "Sieht gut aus!" }]);
    await expect(
      runMatchAgent({ model, loadProfile: async () => profile }, { profileId: profile.id, text: "..." }),
    ).rejects.toThrow(/without extracting and scoring/);
  });
});
