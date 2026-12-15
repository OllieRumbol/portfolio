// Test 28: no page sets a cookie or sends a request to another origin (spec section 6.6,
// privacy). Fonts and scripts are served from the site itself (plan section 3.5, "Fonts").
import { expect, test } from "@playwright/test";
import { everyAddress, themes } from "./everyPage.ts";

for (const theme of themes) {
  test.describe(`privacy, in ${theme} (test 28)`, () => {
    test.use({ colorScheme: theme });

    for (const address of everyAddress) {
      test(`/portfolio/${address} sets no cookie and sends no request to another origin`, async ({
        page,
        context,
        baseURL,
      }) => {
        const siteOrigin = new URL(String(baseURL)).origin;
        const requested: string[] = [];
        page.on("request", (request) => requested.push(request.url()));

        await page.goto(address);
        await page.waitForLoadState("networkidle");

        // data: and blob: addresses never leave the page.
        const otherOrigins = requested.filter(
          (url) =>
            !url.startsWith("data:") &&
            !url.startsWith("blob:") &&
            new URL(url).origin !== siteOrigin,
        );
        expect(otherOrigins).toEqual([]);
        expect(await context.cookies()).toEqual([]);
      });
    }
  });
}
