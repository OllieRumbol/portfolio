// Old hash addresses from the previous site: plan section 7.2, test 4 (spec sections 6.1.7,
// item 5, and 6.2).
import { expect, test } from "@playwright/test";
import { pages } from "../src/content/site.ts";
import { themes } from "./everyPage.ts";

const moves = [
  {
    from: "#/aboutMe",
    to: /\/portfolio\/experience\/$/,
    title: pages.experience.title,
  },
  {
    from: "#/projects",
    to: /\/portfolio\/projects\/$/,
    title: pages.projects.title,
  },
  { from: "#/articles", to: /\/portfolio\/$/, title: pages.home.title },
  { from: "#/cv", to: /\/portfolio\/$/, title: pages.home.title },
  { from: "#/no-such-page", to: /\/portfolio\/$/, title: pages.home.title },
  { from: "#/", to: /\/portfolio\/$/, title: pages.home.title },
];

// Test 27: these run in both themes, in Chromium, Firefox and WebKit (plan section 7.2).
for (const theme of themes) {
  test.describe(`in ${theme}`, () => {
    test.use({ colorScheme: theme });

    test.describe("old addresses (test 4)", () => {
      for (const { from, to, title } of moves) {
        test(`/portfolio/${from} opens the right page`, async ({ page }) => {
          await page.goto(from);

          await expect(page).toHaveURL(to);
          await expect(page).toHaveTitle(title);
        });
      }

      // The old site's address had no trailing slash, so old links may look like this.
      test("/portfolio#/aboutMe, without the slash, opens the Experience page", async ({
        page,
      }) => {
        await page.goto("/portfolio#/aboutMe");

        await expect(page).toHaveURL(/\/portfolio\/experience\/$/);
        await expect(page).toHaveTitle(pages.experience.title);
      });

      test("the old address is replaced, so Back does not return to it", async ({
        page,
      }) => {
        await page.goto("claude/");
        await page.goto("#/aboutMe");
        await expect(page).toHaveURL(/\/portfolio\/experience\/$/);

        await page.goBack();

        await expect(page).toHaveURL(/\/portfolio\/claude\/$/);
      });

      test("a link to a section of the home page stays as it is", async ({
        page,
      }) => {
        await page.goto("#top");

        await expect(page).toHaveURL(/\/portfolio\/#top$/);
      });

      test("an old address on another page stays as it is", async ({
        page,
      }) => {
        await page.goto("projects/#/aboutMe");

        await expect(page).toHaveURL(/\/portfolio\/projects\/#\/aboutMe$/);
        await expect(page).toHaveTitle(pages.projects.title);
      });
    });
  });
}
