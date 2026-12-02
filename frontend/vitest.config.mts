import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Plain logic tests for now; a browser-like environment arrives with the first component test.
    environment: "node",
    include: ["**/*.test.ts", "**/*.test.tsx"],
    exclude: ["node_modules", ".next"],
  },
});
