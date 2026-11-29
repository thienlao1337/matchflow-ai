import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Workspace packages ship raw TypeScript.
  transpilePackages: ["@matchflow/shared", "@matchflow/ai", "@matchflow/db"],
  typedRoutes: true,
};

export default nextConfig;
