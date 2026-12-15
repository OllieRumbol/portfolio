import { defineConfig, devices } from "@playwright/test";

// Setup, once per machine: `npx playwright install chromium firefox webkit`.
// The end-to-end tests run against the built site, so run `npm run build` first.
// scripts/serve-pages.mjs serves it with GitHub Pages' rules (plan section 7.1).
const port = 4173;
const baseURL = `http://localhost:${port}/portfolio/`;

// Test 27: tests 1 to 6 and the console check also run in Firefox and in WebKit, which
// stands for Safari (spec section 6.6, browsers; plan section 7.1). Only files directly in
// e2e/, so e2e/release/links.spec.ts stays out. e2e/live/ has its own config,
// playwright.live.config.ts.
const otherBrowserTests =
  /[\\/]e2e[\\/](pages|no-script|links|old-addresses|theme)\.spec\.ts$/;

export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL },
  projects: [
    // `npm run e2e`: the tests that run on every pull request.
    {
      name: "chromium",
      testIgnore: ["release/**", "live/**"],
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      testMatch: otherBrowserTests,
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "webkit",
      testMatch: otherBrowserTests,
      use: { ...devices["Desktop Safari"] },
    },
    // `npm run release-check`: the tests that run only on the release pull request into main
    // (plan section 8.2). They depend on other sites, or fail while the content is unfinished.
    {
      name: "release",
      testMatch: "release/**/*.spec.ts",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `node scripts/serve-pages.mjs ${port}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
