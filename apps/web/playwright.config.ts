import { defineConfig, devices } from "@playwright/test";
import path from "path";
import fs from "fs";

// Load .env so Playwright test runner shares identical secrets with Next.js webServer
const envPath = path.resolve(__dirname, ".env");
if (fs.existsSync(envPath) && typeof process.loadEnvFile === "function") {
  process.loadEnvFile(envPath);
}

export default defineConfig({
  testDir: "./test/e2e",
  fullyParallel: false,
  workers: 1, // Single worker to avoid database race conditions across test specs
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: {
    baseURL: process.env.PLAYWRIGHT_TEST_BASE_URL || "http://localhost:3000",
    trace: "on-first-retry",
    headless: true,
  },
  projects: [
    {
      name: process.env.QA_WEBKIT === "1" ? "webkit" : "chromium",
      use: { ...devices[process.env.QA_WEBKIT === "1" ? "Desktop Safari" : "Desktop Chrome"] },
    },
  ],
  webServer: process.env.PLAYWRIGHT_TEST_BASE_URL ? undefined : {
    command: "pnpm dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
