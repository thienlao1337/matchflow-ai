import { describe, expect, it } from "vitest";
import nextConfig from "../next.config";
import { securityHeaders } from "./security-headers";

describe("security headers", () => {
  it("forbid framing by other sites", () => {
    const byKey = new Map(securityHeaders.map((h) => [h.key, h.value]));
    expect(byKey.get("X-Frame-Options")).toBe("DENY");
    expect(byKey.get("Content-Security-Policy")).toContain("frame-ancestors 'none'");
    expect(byKey.get("X-Content-Type-Options")).toBe("nosniff");
  });

  it("are applied to every route", async () => {
    const rules = await nextConfig.headers?.();
    expect(rules).toEqual([{ source: "/:path*", headers: securityHeaders }]);
  });
});
