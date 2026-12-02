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

  test("a printed page shows each external link's address, and nothing moves", async ({
    page,
  }) => {
    await page.goto("");
    // An element with a transition and an animation of its own, to show the print rule
    // turns both off.
    await page.evaluate(() => {
      const moving = document.createElement("div");
      moving.id = "moving";
      moving.style.transition = "opacity 1s";
      moving.style.animation = "spin 1s infinite";
      document.body.append(moving);
    });

    await page.emulateMedia({ media: "print" });

    const gitHub = page
      .getByRole("contentinfo")
      .getByRole("link", { name: "GitHub" });
    const href = await gitHub.getAttribute("href");
    const after = await gitHub.evaluate(
      (link) => getComputedStyle(link, "::after").content,
    );
    expect(after).toBe(`" (${href})"`);
    await expect(page.locator("#moving")).toHaveCSS(
      "transition-duration",
      "0s",
    );
    await expect(page.locator("#moving")).toHaveCSS("animation-name", "none");
  });
});
