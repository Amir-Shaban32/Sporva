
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
    include: ["test/unit/**/*.test.ts"],
    setupFiles: ["./test/setup.ts"],
    clearMocks: true,
    restoreMocks: true,
    fileParallelism: true,
    exclude: [...configDefaults.exclude],
  },
});
