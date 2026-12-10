import { DEMO_PROFILE, DEMO_VACANCIES, scoreMatch } from "@matchflow/shared";
import { describe, expect, it, vi } from "vitest";
import { withFallback, type Analyzer } from "./analyzer";
import { createOfflineAnalyzer } from "./offline";

const offline = createOfflineAnalyzer();
const text = DEMO_VACANCIES[0]?.text ?? "";

function failing(): Analyzer {
  return {
    mode: "llm",
    label: "Gemini (test)",
    extract: () => Promise.reject(new Error("model not found")),
    writeLetter: () => Promise.reject(new Error("quota exceeded")),
  };
}

describe("withFallback", () => {
  it("keeps the primary analyzer's mode and label", () => {
    const a = withFallback(failing(), offline);
    expect(a.mode).toBe("llm");
    expect(a.label).toBe("Gemini (test)");
  });

  it("answers with the fallback when the primary throws, and reports the error", async () => {
    const onError = vi.fn();
    const a = withFallback(failing(), offline, onError);

    const requirements = await a.extract(text);
    expect(requirements).toEqual(await offline.extract(text));

    const analysis = scoreMatch(DEMO_PROFILE, requirements);
    const letter = await a.writeLetter(DEMO_PROFILE, requirements, analysis, "sie");
    expect(letter.language).toBe("de");

    expect(onError.mock.calls.map(([step]) => step)).toEqual(["extract", "writeLetter"]);
    expect(onError.mock.calls[0]?.[1]).toBeInstanceOf(Error);
  });

  it("does not touch the fallback when the primary succeeds", async () => {
    const fallback: Analyzer = { ...offline, extract: vi.fn(offline.extract) };
    const a = withFallback(offline, fallback);
    await a.extract(text);
    expect(fallback.extract).not.toHaveBeenCalled();
  });
});
