import { describe, expect, it } from "vitest";
import { createModel, resolveModelConfig } from "./model";

describe("resolveModelConfig", () => {
  it("has no model without any key", () => {
    expect(resolveModelConfig({})).toBeNull();
    expect(resolveModelConfig({ GOOGLE_GENERATIVE_AI_API_KEY: " " })).toBeNull();
  });

  it("uses Gemini's free-tier model when only a Gemini key is set", () => {
    expect(resolveModelConfig({ GOOGLE_GENERATIVE_AI_API_KEY: "g" })).toEqual({
      provider: "google",
      modelId: "gemini-2.5-flash-lite",
    });
  });

  it("uses Claude when only an Anthropic key is set", () => {
    expect(resolveModelConfig({ ANTHROPIC_API_KEY: "a" })?.provider).toBe("anthropic");
  });

  it("prefers Gemini when both keys are set, unless AI_PROVIDER says otherwise", () => {
    const both = { GOOGLE_GENERATIVE_AI_API_KEY: "g", ANTHROPIC_API_KEY: "a" };
    expect(resolveModelConfig(both)?.provider).toBe("google");
    expect(resolveModelConfig({ ...both, AI_PROVIDER: "anthropic" })?.provider).toBe("anthropic");
  });

  it("ignores a forced provider whose key is missing", () => {
    expect(resolveModelConfig({ ANTHROPIC_API_KEY: "a", AI_PROVIDER: "google" })).toBeNull();
  });

  it("lets MATCHFLOW_MODEL override the model id", () => {
    expect(resolveModelConfig({ GOOGLE_GENERATIVE_AI_API_KEY: "g", MATCHFLOW_MODEL: "gemini-2.5-flash" })?.modelId).toBe(
      "gemini-2.5-flash",
    );
  });
});

describe("createModel", () => {
  it("builds the provider's model", () => {
    const model = createModel({ provider: "google", modelId: "gemini-2.5-flash-lite" });
    expect(typeof model === "object" && model.provider).toMatch(/google/);
  });
});
