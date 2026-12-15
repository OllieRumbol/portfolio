// Test 6: the theme follows the device, the toggle switches it, the choice is remembered,
// and the page never shows the other theme first (spec section 6.5, item 3; plan section 3.5).
import { expect, test, type Page } from "@playwright/test";

// No transition, so the icons can be checked at once.
test.use({ reducedMotion: "reduce" });

async function expectTheme(page: Page, theme: "light" | "dark") {
  const next = theme === "light" ? "dark" : "light";
  const toggle = page.getByRole("button", { name: `Switch to ${next} theme` });
  const moon = toggle.locator("svg").nth(0);
  const sun = toggle.locator("svg").nth(1);

  await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
  await expect(toggle).toBeVisible();
  await expect(moon).toHaveCSS("opacity", theme === "light" ? "1" : "0");
  await expect(sun).toHaveCSS("opacity", theme === "dark" ? "1" : "0");
}

test.describe("theme (test 6)", () => {
  test("follows a dark device on the first visit", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });

    await page.goto("");

    await expectTheme(page, "dark");
  });

  test("follows a light device on the first visit", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });

    await page.goto("");

    await expectTheme(page, "light");
  });

  test("the toggle switches the theme, and the choice holds on the next page and after a reload", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("");

    await page.getByRole("button", { name: "Switch to dark theme" }).click();
    await expectTheme(page, "dark");

    await page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "Projects" })
      .click();
    await expect(page).toHaveURL(/\/portfolio\/projects\/$/);
    await expectTheme(page, "dark");

    await page.reload();
    await expectTheme(page, "dark");

    await page.goto("experience/");
    await expectTheme(page, "dark");
  });

  test("the stored choice wins over the device setting", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("");
    await page.getByRole("button", { name: "Switch to light theme" }).click();

    await page.reload();

    await expectTheme(page, "light");
  });

  test("the page never shows the other theme first", async ({ page }) => {
    // Records data-theme when the body first exists, before anything is painted, and
    // every later change to it.
    await page.addInitScript(() => {
      const record: { atBody?: string; changes: string[] } = { changes: [] };
      Object.assign(window, { themeRecord: record });
      new MutationObserver(() => {
        if (record.atBody === undefined && document.body) {
          record.atBody = document.documentElement.dataset.theme ?? "none";
        }
      }).observe(document, { childList: true, subtree: true });
      new MutationObserver(() => {
        record.changes.push(document.documentElement.dataset.theme ?? "none");
      }).observe(document, {
        attributes: true,
        attributeFilter: ["data-theme"],
        subtree: true,
      });
    });
    await page.emulateMedia({ colorScheme: "dark" });

    await page.goto("");
    await expectTheme(page, "dark");

    const record = await page.evaluate(
      () =>
        (
          window as unknown as {
            themeRecord: { atBody: string; changes: string[] };
          }
        ).themeRecord,
    );
    expect(record.atBody).toBe("dark");
    expect(record.changes).toEqual(["dark"]);
  });

  test.describe("when storage is blocked", () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript(() => {
        const blocked = () => {
          throw new DOMException("Storage is blocked", "SecurityError");
        };
        Object.defineProperty(window, "localStorage", { get: blocked });
      });
    });

    test("the theme follows the device, and the toggle still works", async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: "dark" });

      await page.goto("");
      await expectTheme(page, "dark");

      await page.getByRole("button", { name: "Switch to light theme" }).click();
      await expectTheme(page, "light");
    });
  });
});
