export { profile, requirements } from "@matchflow/shared/fixtures";
import { MockLanguageModelV4 } from "ai/test";

const usage = {
  inputTokens: { total: 10, noCache: 10, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 10, text: 10, reasoning: 0 },
};

type Step =
  | { text: string }
  | { toolCalls: Array<{ name: string; input?: unknown }> };

/** A mock model that replays the given steps, one per doGenerate call. */
export function scriptedModel(steps: Step[]): MockLanguageModelV4 {
  let i = 0;
  return new MockLanguageModelV4({
    doGenerate: async () => {
      const step = steps[Math.min(i++, steps.length - 1)];
      if (!step) throw new Error("scriptedModel: no steps");
      if ("text" in step) {
        return {
          content: [{ type: "text", text: step.text }],
          finishReason: { unified: "stop", raw: "end_turn" },
          usage,
          warnings: [],
        };
      }
      return {
        content: step.toolCalls.map((c, n) => ({
          type: "tool-call" as const,
          toolCallId: `call_${i}_${n}`,
          toolName: c.name,
          input: JSON.stringify(c.input ?? {}),
        })),
        finishReason: { unified: "tool-calls", raw: "tool_use" },
        usage,
        warnings: [],
      };
    },
  });
}
