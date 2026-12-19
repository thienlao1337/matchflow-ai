import { defineConfig } from "vitest/config";

// Only pure logic (src/lib) is unit-tested here; screens are verified via Expo Web.
export default defineConfig({ test: { include: ["src/**/*.test.ts"], environment: "node" } });
