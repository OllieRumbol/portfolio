// Test 21: every external link responds (plan section 7.2, spec sections 5.2 and 6.1.5).
// It runs in `npm run release-check`, not in `npm run e2e`, because it depends on other sites.
import { expect, test } from "@playwright/test";
import { sitePages } from "../everyPage.ts";

// LinkedIn blocks automated requests, so its links are checked by hand (plan section 7.2).
const checkedByHand = ["linkedin.com"];

function isCheckedByHand(address: string) {
  const host = new URL(address).hostname;
  return checkedByHand.some(
    (site) => host === site || host.endsWith(`.${site}`),
  );
}

test("every external link responds (test 21)", async ({ page, request }) => {
  const addresses = new Set<string>();
  for (const { address } of sitePages) {
    await page.goto(address);
    for (const link of await page.locator('a[href^="http"]').all()) {
      addresses.add((await link.getAttribute("href")) ?? "");
    }
  }

  for (const address of addresses) {
    if (isCheckedByHand(address)) continue;
    const response = await request.get(address);
    // Soft, so one run lists every dead link, not only the first.
    expect.soft(response.status(), address).toBeLessThan(400);
  }
});
