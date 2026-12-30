import { defineConfig } from "@playwright/test";
export default defineConfig({
  timeout: 60000,
  workers: 3,
  testDir: "./tests",
  testMatch: "**/*.spec.js",
  fullyParallel: true,
  use: { baseURL: "http://127.0.0.1:4790", browserName: "chromium" },
  webServer: {
    command: "npm start",
    env: { PORT: "4790", DATA_DIR: "test-storage", NODE_ENV: "test" },
    url: "http://127.0.0.1:4790/api/health",
    reuseExistingServer: false,
  },
});
