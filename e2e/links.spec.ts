// Test 3: every internal link leads to a page or section that exists (spec section 6.1.7,
// items 1 and 4). Test 29: every external link opens in a new tab with
// rel="noopener noreferrer", and no internal link does (spec section 6.1.7, item 3).
// Both read every link in the page, the phone menu's included.
import { expect, test, type Page } from "@playwright/test";
import { everyAddress, themes } from "./everyPage.ts";

type PageLink = { href: string; target: string | null; rel: string | null };

async function linksIn(page: Page): Promise<PageLink[]> {
  return page.locator("a[href]").evaluateAll((links) =>
    links.map((link) => ({
      href: (link as HTMLAnchorElement).href,
      target: link.getAttribute("target"),
      rel: link.getAttribute("rel"),
    })),
  );
}

function isInternal(href: string, page: Page) {
  return new URL(href).origin === new URL(page.url()).origin;
}

for (const theme of themes) {
  test.describe(`links, in ${theme}`, () => {
    test.use({ colorScheme: theme });

    for (const address of everyAddress) {
      test(`/portfolio/${address}: every internal link leads to a page or section that exists (test 3)`, async ({
        page,
        context,
      }) => {
        await page.goto(address);
        await page.waitForLoadState("networkidle");
        const internal = (await linksIn(page))
          .map((link) => link.href)
          .filter((href) => isInternal(href, page));
        expect(internal.length).toBeGreaterThan(0);

        for (const href of new Set(internal)) {
          const target = new URL(href);
          const response = await context.request.get(href);
          expect(response.status(), href).toBe(200);

          if (target.hash) {
            const section = await context.newPage();
            await section.goto(href);
            await expect(
              section.locator(
                `[id="${decodeURIComponent(target.hash.slice(1))}"]`,
              ),
              href,
            ).toHaveCount(1);
            await section.close();
          }
        }
      });

      test(`/portfolio/${address}: external links open in a new tab, internal links do not (test 29)`, async ({
        page,
      }) => {
        await page.goto(address);
        await page.waitForLoadState("networkidle");
        const links = await linksIn(page);
        const external = links.filter((link) => !isInternal(link.href, page));
        expect(external.length).toBeGreaterThan(0);

        for (const link of external) {
          expect(link.target, link.href).toBe("_blank");
          const rel = (link.rel ?? "").split(/\s+/);
          expect(rel, link.href).toContain("noopener");
          expect(rel, link.href).toContain("noreferrer");
        }
        for (const link of links.filter((link) =>
          isInternal(link.href, page),
        )) {
          expect(link.target, link.href).toBeNull();
        }
      });
    }
  });
}
