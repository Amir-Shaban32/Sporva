
import { configDefaults, defineConfig } from "vitest/config";
import { resolve } from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@shared": resolve(process.cwd(), "src/shared"),
      "@domains": resolve(process.cwd(), "src/domains"),
      "@generated": resolve(process.cwd(), "generated"),
    },
  },

  test: {
    environment: "node",
    include: ["test/integration/**/*.test.ts"],
    setupFiles: [
      "./test/setup.ts",
      "./test/integration/setup.ts",
    ],
    clearMocks: true,
    restoreMocks: true,
    fileParallelism: false,
    maxWorkers: 1,
    exclude: [...configDefaults.exclude],
  },
});
