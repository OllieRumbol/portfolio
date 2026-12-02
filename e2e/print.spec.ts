// Test 30: a printed page has no top bar, uses the light theme colours and fits the page
// width (spec section 6.7, plan section 3.5 "Printing"). The tab panels arrive with T13 and
// T14; base.css already shows every hidden tab panel in print.
import { expect, test } from "@playwright/test";
import { sitePages } from "./everyPage.ts";

const lightBackground = "rgb(244, 246, 243)";
const lightInk = "rgb(12, 20, 16)";

test.describe("print (test 30)", () => {
  // The width of an A4 page at 96 pixels an inch.
  test.use({ viewport: { width: 794, height: 1123 } });

  for (const { address } of sitePages) {
    test(`/portfolio/${address} prints light, without the top bar, within the page width`, async ({
      page,
    }) => {
      // The reader chose the dark theme, which must not print.
      await page.addInitScript(() => {
        localStorage.setItem("theme", "dark");
      });
      await page.goto(address);
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

      await page.emulateMedia({ media: "print" });

      await expect(page.getByRole("navigation", { name: "Main" })).toBeHidden();
      await expect(page.locator("body")).toHaveCSS(
        "background-color",
        lightBackground,
      );
      await expect(page.locator("body")).toHaveCSS("color", lightInk);
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow).toBe(0);
    });
  }
});
