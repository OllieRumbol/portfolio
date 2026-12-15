// Test 31: at phone width a menu reaches every page and LinkedIn, and on desktop the current
// page is marked by more than colour (spec sections 6.1.7 item 1, 6.5 items 5 and 8, and
// 6.6 accessibility; docs/design/mockups/phone-menu.html and current-page-options.html).
import { expect, test, type Page } from "@playwright/test";
import { pageLinks } from "../src/content/site.ts";
import { sitePages } from "./everyPage.ts";

// No transition, so each state can be checked at once.
test.use({ reducedMotion: "reduce" });

const green = { light: "rgb(21, 128, 61)", dark: "rgb(74, 222, 128)" };

function menuButton(page: Page) {
  return page.getByRole("button", { name: "Menu" });
}

function phoneMenu(page: Page) {
  return page.getByRole("navigation", { name: "Menu" });
}

async function openMenu(page: Page) {
  await menuButton(page).click();
  await expect(menuButton(page)).toHaveAttribute("aria-expanded", "true");
  await expect(phoneMenu(page)).toBeVisible();
}

async function expectClosed(page: Page) {
  await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false");
  await expect(phoneMenu(page)).toBeHidden();
}

test.describe("phone menu at 375 px (test 31)", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  for (const { address } of sitePages) {
    for (const theme of ["light", "dark"] as const) {
      test(`/portfolio/${address} in ${theme}: the menu reaches every page and LinkedIn, and marks the current page`, async ({
        page,
      }) => {
        await page.emulateMedia({ colorScheme: theme });
        await page.goto(address);

        // The bar's own links are hidden. The button replaces them.
        const main = page.getByRole("navigation", { name: "Main" });
        for (const { label } of pageLinks) {
          await expect(main.getByRole("link", { name: label })).toBeHidden();
        }
        await expectClosed(page);

        await openMenu(page);
        const menu = phoneMenu(page);
        for (const { label, href } of pageLinks) {
          const link = menu.getByRole("link", { name: label });
          await expect(link).toBeVisible();
          await expect(link).toHaveAttribute("href", `/portfolio${href}`);

          // Only the current page has the dot and the bolder text.
          const current = `${address}` === href.slice(1);
          const dot = link.locator("span").first();
          if (current) {
            await expect(link).toHaveAttribute("aria-current", "page");
            await expect(link).toHaveCSS("font-weight", "600");
            await expect(dot).toHaveCSS("background-color", green[theme]);
          } else {
            await expect(link).not.toHaveAttribute("aria-current");
            await expect(dot).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
          }
        }
        const contact = menu.getByRole("link", {
          name: "Message me on LinkedIn",
        });
        await expect(contact).toBeVisible();
        await expect(contact).toHaveAttribute("target", "_blank");

        // Nothing spills sideways while the menu is open.
        const scrollWidth = await page.evaluate(
          () => document.documentElement.scrollWidth,
        );
        expect(scrollWidth).toBeLessThanOrEqual(375);
      });
    }
  }

  test("with reduced motion, the menu opens with no animation", async ({
    page,
  }) => {
    await page.goto("");
    await openMenu(page);

    for (const moving of [
      phoneMenu(page),
      phoneMenu(page).locator("li").first(),
      menuButton(page).locator("line").first(),
    ]) {
      await expect(moving).toHaveCSS("transition-duration", "0s");
    }
  });

  test("the button closes the menu", async ({ page }) => {
    await page.goto("");
    await openMenu(page);

    await menuButton(page).click();

    await expectClosed(page);
  });

  test("a link closes the menu and opens its page", async ({ page }) => {
    await page.goto("");
    await openMenu(page);

    await phoneMenu(page).getByRole("link", { name: "Projects" }).click();

    await expect(page).toHaveURL(/\/portfolio\/projects\/$/);
    await expectClosed(page);
  });

  test("a tap on the faded page closes the menu, and does not reach the page", async ({
    page,
  }) => {
    await page.goto("");
    await openMenu(page);
    const menuBox = await phoneMenu(page).boundingBox();
    if (!menuBox) throw new Error("The open menu has no box.");

    // Below the panel, on the faded page.
    await page.mouse.click(187, menuBox.y + menuBox.height + 40);

    await expectClosed(page);
    await expect(page).toHaveURL(/\/portfolio\/$/);
  });

  test("Escape closes the menu and puts focus back on the button", async ({
    page,
  }) => {
    await page.goto("");
    await openMenu(page);
    await page.keyboard.press("Tab");
    await expect(
      phoneMenu(page).getByRole("link", { name: "Experience" }),
    ).toBeFocused();

    await page.keyboard.press("Escape");

    await expectClosed(page);
    await expect(menuButton(page)).toBeFocused();
  });

  test("Tab past the last menu item closes the menu", async ({ page }) => {
    await page.goto("");
    await openMenu(page);
    await phoneMenu(page)
      .getByRole("link", { name: "Message me on LinkedIn" })
      .focus();

    await page.keyboard.press("Tab");

    await expectClosed(page);
    // The top bar is the header that holds the menu button. The home page has a header
    // of its own inside main.
    const inBar = await menuButton(page).evaluate((button) => {
      const bar = button.closest("header");
      if (bar === null) throw new Error("The menu button is not in a header.");
      return bar.contains(document.activeElement);
    });
    expect(inBar).toBe(false);
  });

  test("the menu stays closed after Back to the page where it was opened", async ({
    page,
  }) => {
    await page.goto("experience/");
    await openMenu(page);
    await page.getByRole("link", { name: "Oliver Bourne" }).click();
    await expect(page).toHaveURL(/\/portfolio\/$/);

    await page.goBack();

    await expect(page).toHaveURL(/\/portfolio\/experience\/$/);
    await expectClosed(page);
  });

  test("the menu closes when the window grows past 640 px, and stays closed", async ({
    page,
  }) => {
    await page.goto("");
    await openMenu(page);

    await page.setViewportSize({ width: 812, height: 375 });
    // The button is hidden at this width, so the query must include hidden elements.
    await expect(
      page.getByRole("button", { name: "Menu", includeHidden: true }),
    ).toHaveAttribute("aria-expanded", "false");
    await page.setViewportSize({ width: 375, height: 812 });

    await expectClosed(page);
  });

  test("Tab skips the closed menu", async ({ page }) => {
    await page.goto("");
    await menuButton(page).focus();

    await page.keyboard.press("Tab");

    const inMenu = await page.evaluate(
      () => document.activeElement?.closest("#site-menu") !== null,
    );
    expect(inMenu).toBe(false);
  });
});

test.describe("current page mark at 1280 px (test 31)", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  for (const theme of ["light", "dark"] as const) {
    test(`in ${theme}: the current link is bolder with a green dot, and the button is hidden`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto("experience/");

      await expect(menuButton(page)).toBeHidden();
      const main = page.getByRole("navigation", { name: "Main" });
      const current = main.getByRole("link", { name: "Experience" });
      const other = main.getByRole("link", { name: "Projects" });
      await expect(current).toHaveCSS("font-weight", "600");
      await expect(other).toHaveCSS("font-weight", "500");

      const dot = await current.evaluate((link) => {
        const after = getComputedStyle(link, "::after");
        return { content: after.content, background: after.backgroundColor };
      });
      expect(dot).toEqual({ content: '""', background: green[theme] });
      const otherDot = await other.evaluate(
        (link) => getComputedStyle(link, "::after").content,
      );
      expect(otherDot).toBe("none");
    });
  }

  test("the links do not move when the current page changes", async ({
    page,
  }) => {
    async function linkPositions() {
      return page
        .getByRole("navigation", { name: "Main" })
        .locator("a[data-label] > span")
        .evaluateAll((labels) =>
          labels.map((label) => label.getBoundingClientRect().left),
        );
    }

    await page.goto("experience/");
    const onExperience = await linkPositions();
    await page.goto("claude/");
    const onClaude = await linkPositions();
    await page.goto("");
    const onHome = await linkPositions();

    expect(onClaude).toEqual(onExperience);
    expect(onHome).toEqual(onExperience);
  });
});
