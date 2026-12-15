import { defineConfig, devices } from "@playwright/test";
import { siteAddress } from "./src/content/site.ts";

// `npm run e2e:live`: test 22 against the live site, after the release (plan section 8.4,
// step 5). It has its own config, so it needs no build and starts no local server.
export default defineConfig({
  testDir: "e2e/live",
  reporter: "list",
  use: { baseURL: siteAddress },
  projects: [{ name: "live", use: { ...devices["Desktop Chrome"] } }],
});
