import { describe, expect, it } from "vitest";
import { annotate } from "./annotate";

const marked = (text: string, marks: Parameters<typeof annotate>[1]) =>
  annotate(text, marks)
    .filter((s) => s.mark)
    .map((s) => `${s.mark}:${s.text}`);

describe("annotate", () => {
  it("marks have / missing / nice terms case-insensitively and keeps the original spelling", () => {
    expect(
      marked("Erfahrung mit typescript und Python, von Vorteil: Docker.", {
        have: ["TypeScript"],
        missing: ["Python"],
        nice: ["Docker"],
      }),
    ).toEqual(["have:typescript", "missing:Python", "nice:Docker"]);
  });

  it("lets longer terms win and only matches whole words", () => {
    expect(
      marked("React Native, React und JavaScript statt Java.", { have: ["React", "React Native"], missing: ["Java"], nice: [] }),
    ).toEqual(["have:React Native", "have:React", "missing:Java"]);
  });

  it("reassembles to the exact original text", () => {
    const text = "Node.js (Pflicht) – Next.js wünschenswert.\nDeutsch C1.";
    const segments = annotate(text, { have: ["Node.js", "Next.js"], missing: [], nice: [] });
    expect(segments.map((s) => s.text).join("")).toBe(text);
  });

  it("returns the whole text unmarked without terms", () => {
    expect(annotate("Hallo", { have: [], missing: [], nice: [] })).toEqual([{ text: "Hallo", mark: null }]);
  });
});
