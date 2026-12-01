import { defineConfig, devices } from "@playwright/test";

/**
 * Acceptance E2E configuration — drives the real SPA against a running FastAPI backend.
 *
 * Prerequisites (see tests/e2e/README.md):
 *  - Backend running and seeded on http://127.0.0.1:8010 (docs in the backend README).
 *  - Playwright starts the Vite dev server itself (which proxies /api to the backend).
 *
 * Specs are derived from the use case diagrams in the backend docs/use-case/ and mirror the
 * UI forms in docs/forms/. Each test carries its UC-ID.
 */
const PORT = 5180;
const BASE_URL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  timeout: 30_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: "npm run dev",
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
