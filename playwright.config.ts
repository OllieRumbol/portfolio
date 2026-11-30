import { defineConfig, devices } from "@playwright/test";

// Setup, once per machine: `npx playwright install chromium`.
// The end-to-end tests run against the built site, so run `npm run build` first.
// scripts/serve-pages.mjs serves it with GitHub Pages' rules (plan section 7.1).
const port = 4173;
const baseURL = `http://localhost:${port}/portfolio/`;

export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `node scripts/serve-pages.mjs ${port}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
