import type { NextConfig } from "next";
import { securityHeaders } from "./lib/security-headers";

const nextConfig: NextConfig = {
  // Workspace packages ship raw TypeScript.
  transpilePackages: ["@matchflow/shared", "@matchflow/ai", "@matchflow/db"],
  typedRoutes: true,
  async headers() {
    return [{ source: "/:path*", headers: [...securityHeaders] }];
  },
};

export default nextConfig;
