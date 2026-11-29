import { describe, expect, it } from "vitest";
import { decideSwipe } from "./swipe";

describe("decideSwipe", () => {
  const width = 400;
  it("snaps back for short, slow drags", () => {
    expect(decideSwipe(60, 100, width)).toBe("reset");
  });
  it("uses direction for long drags", () => {
    expect(decideSwipe(150, 0, width)).toBe("shortlist");
    expect(decideSwipe(-150, 0, width)).toBe("dismiss");
  });
  it("accepts fast flicks in the drag direction", () => {
    expect(decideSwipe(40, 1200, width)).toBe("shortlist");
    expect(decideSwipe(-40, -1200, width)).toBe("dismiss");
  });
  it("ignores a flick against the drag direction", () => {
    expect(decideSwipe(40, -1200, width)).toBe("reset");
  });
});
