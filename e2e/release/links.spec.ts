// Test 21: every external link responds (plan section 7.2, spec sections 5.2 and 6.1.5).
// It runs in `npm run release-check`, not in `npm run e2e`, because it depends on other sites.
import { expect, test } from "@playwright/test";
import { everyAddress } from "../everyPage.ts";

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
  for (const address of everyAddress) {
    await page.goto(address);
    for (const link of await page.locator('a[href^="http"]').all()) {
      addresses.add((await link.getAttribute("href")) ?? "");
    }
  }

  // Each link is checked even when an earlier one fails, so one run lists every dead link.
  for (const address of addresses) {
    if (isCheckedByHand(address)) continue;
    try {
      const response = await request.get(address, { timeout: 15_000 });
      expect.soft(response.status(), address).toBeLessThan(400);
    } catch (error) {
      // A site that does not answer, or whose name no longer resolves. The error is the message.
      expect.soft(error, `${address} did not respond`).toBeUndefined();
    }
  }
});
