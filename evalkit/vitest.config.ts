import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: [".runs/**/*.test.ts", ".runs/**/*.test.tsx"],
    environment: "node", // React tests opt in with: // @vitest-environment jsdom
    testTimeout: 10000,
    teardownTimeout: 5000,
    reporters: ["dot"],
    // Memory lockdown: one vitest = at most 2 forked workers (jsdom workers are the RAM hogs).
    pool: "forks",
    poolOptions: { forks: { minForks: 1, maxForks: 2, execArgv: ["--max-old-space-size=1024"] } },
  },
});
