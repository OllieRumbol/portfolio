// Test 2: with JavaScript turned off, each page shows its headings and every link (spec
// sections 6.7 and 6.5, item 10; plan section 3.5, "Interactive details without
// JavaScript"). The test compares each page with the same page after its script has run.
// Content that is in the page only after the script runs is missing without it.
//
// The checks run at desktop width. On a phone, the top bar's page links are in the menu,
// which needs JavaScript (spec section 6.7). Without JavaScript the theme script does not
// run either, so the page shows the light theme on a dark device.
import { expect, test } from "@playwright/test";
import { everyAddress, themes } from "./everyPage.ts";

type PageContent = { headings: string[]; links: string[] };

// Every heading and every link address in the page, hidden ones included, so a tab panel
// that the script hides still counts. The phone menu is left out: it repeats the top
// bar's links and does not show at desktop width.
function pageContent(): PageContent {
  const inPhoneMenu = (element: Element) =>
    element.closest("#site-menu") !== null;
  // Text hidden from screen readers is not part of a heading's name. The home page
  // title draws its name for the eye and gives screen readers a hidden copy.
  const text = (element: Element) => {
    const copy = element.cloneNode(true) as Element;
    copy.querySelectorAll('[aria-hidden="true"]').forEach((hidden) => {
      hidden.remove();
    });
    return (copy.textContent ?? "").replace(/\s+/g, " ").trim();
  };

  const headings = [
    ...document.querySelectorAll("h1, h2, h3, h4, h5, h6"),
  ].filter((heading) => !inPhoneMenu(heading));
  const links = [...document.querySelectorAll("a[href]")].filter(
    (link) => !inPhoneMenu(link),
  );

  return {
    headings: [...new Set(headings.map(text))],
    links: [...new Set(links.map((link) => link.getAttribute("href") ?? ""))],
  };
}

for (const theme of themes) {
  test.describe(`with JavaScript turned off, in ${theme} (test 2)`, () => {
    test.use({ colorScheme: theme, viewport: { width: 1280, height: 800 } });

    for (const address of everyAddress) {
      test(`/portfolio/${address} shows every heading and link`, async ({
        page,
        browser,
        baseURL,
      }) => {
        await page.goto(address);
        await page.waitForLoadState("networkidle");
        const expected = await page.evaluate(pageContent);
        expect(expected.headings.length).toBeGreaterThan(0);
        expect(expected.links.length).toBeGreaterThan(0);

        const noScript = await browser.newContext({
          baseURL,
          colorScheme: theme,
          javaScriptEnabled: false,
          viewport: { width: 1280, height: 800 },
        });
        const stillPage = await noScript.newPage();
        await stillPage.goto(address);

        // The whole heading, so "Projects" is not found inside "Earlier projects". An
        // empty name would match any heading.
        for (const heading of expected.headings) {
          expect(heading, "a heading with no name").not.toBe("");
          await expect(
            stillPage
              .getByRole("heading", { name: heading, exact: true })
              .first(),
            heading,
          ).toBeVisible();
        }
        for (const href of expected.links) {
          // A quote or backslash in the address would break the selector.
          const quoted = href.replace(/["\\]/g, "\\$&");
          await expect(
            stillPage
              .locator("a[href]:not(#site-menu a)")
              .and(stillPage.locator(`[href="${quoted}"]`))
              .first(),
            href,
          ).toBeVisible();
        }

        await noScript.close();
      });
    }
  });
}
