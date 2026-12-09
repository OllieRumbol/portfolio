// Test 30: a printed page has no top bar, uses the light theme colours and fits the page
// width (spec section 6.7, plan section 3.5 "Printing"). The tab panels arrive with T13 and
// T14; base.css already shows every hidden tab panel in print.
import { expect, test } from "@playwright/test";
import { claudeTeaser } from "../src/content/claude.ts";
import { testimonials } from "../src/content/testimonials.ts";
import { everyAddress } from "./everyPage.ts";

const lightBackground = "rgb(244, 246, 243)";
const lightInk = "rgb(12, 20, 16)";

test.describe("print (test 30)", () => {
  // The width of an A4 page at 96 pixels an inch.
  test.use({ viewport: { width: 794, height: 1123 } });

  for (const address of everyAddress) {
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

    // In print the address joins the link's name, so "Site source" matches "GitHub" too.
    const gitHub = page
      .getByRole("contentinfo")
      .getByRole("link", { name: /^GitHub/ });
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

  // Paper cannot point, press or open, so what the reader chooses on screen all prints.
  test("the home page prints every step note and every full testimonial, without the buttons", async ({
    page,
  }) => {
    await page.goto("");
    const voices = page.getByRole("region", { name: "Testimonials" });
    const names = voices.getByRole("group", { name: "Choose a colleague" });
    // Wait for the script, which hides all but one of each.
    await expect(names).toBeVisible();

    await page.emulateMedia({ media: "print" });

    await expect(names).toBeHidden();
    const teaser = page.locator("main section:has(aside)");
    for (const step of claudeTeaser.steps) {
      await expect(teaser.getByText(step.note)).toBeVisible();
    }
    for (const testimonial of testimonials) {
      await expect(
        voices.locator("blockquote").getByText(testimonial.pullQuote),
      ).toBeVisible();
      await expect(
        voices.getByText(testimonial.paragraphs.at(-1)!, { exact: true }),
      ).toBeVisible();
    }
  });
});
