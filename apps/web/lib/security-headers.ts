/**
 * Response headers for every route, wired up in next.config.ts.
 *
 * The CSP leaves script and style sources alone (Next.js injects inline scripts; a
 * policy with 'unsafe-inline' would only look strict). It locks down what matters for
 * this app: no framing by other sites, no <base> hijacking, forms post only here.
 */
export const securityHeaders: ReadonlyArray<{ key: string; value: string }> = [
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
  },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];
