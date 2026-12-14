import { defineConfig } from "vitest/config";

// Coverage-only entry point. Runs the unit and integration projects in a single
// Vitest process so one merged coverage report is produced. The existing project
// configs are reused through `extends` and are not modified, so unit tests keep
// parallel file execution and integration tests keep `fileParallelism: false`.
export default defineConfig({
  test: {
    projects: [
      { extends: "./vitest.config.ts", test: { name: "unit" } },
      { extends: "./vitest.integration.config.ts", test: { name: "integration" } },
    ],
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: ["src/scripts/**", "src/swagger.ts"],
      reporter: ["text", "json-summary", "html"],
      reportsDirectory: "./coverage",
    },
  },
});
