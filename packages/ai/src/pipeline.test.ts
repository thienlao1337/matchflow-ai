import { describe, expect, it, vi } from "vitest";
import { profile, requirements, scriptedModel } from "./__fixtures__";
import { createLlmAnalyzer } from "./analyzer";
import { ProfileNotFoundError, runMatchPipeline } from "./pipeline";

const letter = { language: "de", subject: "Bewerbung als Mobile Developer", body: "Sehr geehrte Damen und Herren, ..." };
const vacancyText = "Wir suchen einen Mobile Developer (m/w/d) mit TypeScript, React Native und React. ".repeat(2);
const fixedNow = () => new Date("2026-11-29T12:00:00.000Z");

describe("runMatchPipeline", () => {
  it("extracts, scores, writes a letter and fires the webhook for a high match", async () => {
    const model = scriptedModel([{ text: JSON.stringify(requirements) }, { text: JSON.stringify(letter) }]);
    const fetch = vi.fn(async () => new Response(null, { status: 200 }));

    const { result, trace } = await runMatchPipeline(
      { analyzer: createLlmAnalyzer(model), loadProfile: async () => profile, webhookUrl: "https://hooks.example.com/x", fetch, now: fixedNow },
      { profileId: profile.id, text: vacancyText, sourceUrl: "https://jobs.example.com/1" },
    );

    expect(result.analysis.matchScore).toBe(93);
    expect(result.coverLetter?.subject).toBe(letter.subject);
    expect(result.coverLetter?.style).toBe("sie");
    expect(trace.map((t) => [t.step, t.skipped])).toEqual([
      ["extract", false],
      ["redFlags", false],
      ["score", false],
      ["letter", false],
    ]);
    expect(result.webhookSent).toBe(true);
    expect(model.doGenerateCalls).toHaveLength(2);

    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://hooks.example.com/x");
    expect(JSON.parse(String(init.body))).toEqual({
      event: "match.high",
      profileId: profile.id,
      vacancyTitle: requirements.title,
      company: requirements.company,
      matchScore: 93,
      sourceUrl: "https://jobs.example.com/1",
      sentAt: "2026-11-29T12:00:00.000Z",
    });
  });

  it("skips the letter and the webhook for a weak match", async () => {
    const weak = { ...requirements, mustHaveSkills: ["Kotlin", "Swift"] };
    const model = scriptedModel([{ text: JSON.stringify(weak) }]);
    const fetch = vi.fn();

    const { result, trace } = await runMatchPipeline(
      { analyzer: createLlmAnalyzer(model), loadProfile: async () => profile, webhookUrl: "https://hooks.example.com/x", fetch },
      { profileId: profile.id, text: vacancyText },
    );

    expect(trace.at(-1)).toEqual({ step: "letter", ms: 0, skipped: true });
    expect(result.analysis.recommendation).toBe("skip");
    expect(result.coverLetter).toBeNull();
    expect(result.webhookSent).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
    expect(model.doGenerateCalls).toHaveLength(1);
  });

  it("does not fail the analysis when the webhook is down", async () => {
    const model = scriptedModel([{ text: JSON.stringify(requirements) }, { text: JSON.stringify(letter) }]);
    const fetch = vi.fn(async () => {
      throw new Error("ECONNREFUSED");
    });
    const { result } = await runMatchPipeline(
      { analyzer: createLlmAnalyzer(model), loadProfile: async () => profile, webhookUrl: "https://hooks.example.com/x", fetch },
      { profileId: profile.id, text: vacancyText },
    );
    expect(result.webhookSent).toBe(false);
    expect(result.analysis.matchScore).toBe(93);
  });

  it("rejects model output that does not match the schema", async () => {
    const model = scriptedModel([{ text: JSON.stringify({ title: "only a title" }) }]);
    await expect(
      runMatchPipeline({ analyzer: createLlmAnalyzer(model), loadProfile: async () => profile }, { profileId: profile.id, text: vacancyText }),
    ).rejects.toThrow();
  });

  it("throws ProfileNotFoundError for an unknown profile", async () => {
    const model = scriptedModel([{ text: JSON.stringify(requirements) }]);
    await expect(
      runMatchPipeline({ analyzer: createLlmAnalyzer(model), loadProfile: async () => null }, { profileId: profile.id, text: vacancyText }),
    ).rejects.toBeInstanceOf(ProfileNotFoundError);
  });
});
