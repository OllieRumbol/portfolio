// Test 9: axe finds no serious or critical issue. Test 11: with the keyboard alone, every
// link and control can be reached and used, and focus is visible. Both run on every page,
// in both themes, at desktop and phone width (spec section 6.6, accessibility).
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { everyAddress, themes } from "./everyPage.ts";

const widths = [
  { name: "desktop", viewport: { width: 1280, height: 800 } },
  { name: "phone", viewport: { width: 375, height: 812 } },
] as const;

// The serious and critical issues, as "rule: element" lines that say what to fix. Text
// marked as decoration, such as the JWT drawing's faded token, is left out: WCAG 1.4.3
// does not ask decoration to meet the contrast minimum.
async function seriousIssues(page: Page, include?: string) {
  let axe = new AxeBuilder({ page }).exclude("[data-decorative]");
  if (include) axe = axe.include(include);
  const results = await axe.analyze();

  return results.violations
    .filter(
      (violation) =>
        violation.impact === "serious" || violation.impact === "critical",
    )
    .flatMap((violation) =>
      violation.nodes.map(
        (node) => `${violation.id}: ${node.target.join(" ")}`,
      ),
    );
}

// How many transitions and animations are running in a part of the page. A transition that
// waits for its delay counts as running.
async function runningTransitions(page: Page, selector: string) {
  return page
    .locator(selector)
    .evaluate(
      (part) =>
        part
          .getAnimations({ subtree: true })
          .filter((animation) => animation.playState === "running").length,
    );
}

// Marks every element the keyboard should reach: each visible link, button and form
// field that is not disabled or inside an inert part of the page. Returns how many. A tab
// that is not chosen is left out: in the WAI-ARIA tabs pattern, Tab reaches the chosen
// tab and the arrow keys reach the others (e2e/experience.spec.ts tests those).
async function markKeyboardTargets(page: Page) {
  return page.evaluate(() => {
    const selector =
      "a[href], button, input, select, textarea, [tabindex]:not([tabindex='-1'])";
    const targets = [
      ...document.querySelectorAll<HTMLElement>(selector),
    ].filter(
      (element) =>
        !element.matches(":disabled") &&
        !element.matches("[role='tab'][tabindex='-1']") &&
        element.closest("[inert]") === null &&
        element.checkVisibility({ visibilityProperty: true }),
    );
    targets.forEach((element, index) => {
      element.dataset.keyboardTarget = String(index);
    });
    return targets.length;
  });
}

// Presses Tab until focus comes round again, and returns each target reached, with
// whether its focus ring could be seen.
async function tabThroughPage(page: Page, targets: number) {
  const reached = new Map<string, boolean>();

  for (let press = 0; press < targets + 5; press += 1) {
    await page.keyboard.press("Tab");
    const focused = await page.evaluate(() => {
      const element = document.activeElement as HTMLElement | null;
      const target = element?.dataset.keyboardTarget;
      if (!element || target === undefined) return null;
      const style = getComputedStyle(element);
      const ringShows =
        style.outlineStyle !== "none" &&
        parseFloat(style.outlineWidth) >= 2 &&
        style.outlineColor !== "rgba(0, 0, 0, 0)";
      return { target, ringShows };
    });
    if (!focused) continue;
    if (reached.has(focused.target)) break;
    reached.set(focused.target, focused.ringShows);
  }

  return reached;
}

for (const theme of themes) {
  for (const { name, viewport } of widths) {
    test.describe(`accessibility, in ${theme}, at ${name} width`, () => {
      test.use({ colorScheme: theme, viewport });

      // axe skips a hidden tab panel, so each year tab on the Experience page is chosen in
      // turn and checked as it shows (T13: the page checks pass in every tab state).
      test("/portfolio/experience/: axe finds no serious or critical issue in any year tab (test 9)", async ({
        page,
      }) => {
        await page.goto("experience/");
        await page.waitForLoadState("networkidle");
        const tabs = page.locator("#logistics").getByRole("tab");
        await expect(tabs.first()).toBeVisible();

        const issues: string[] = [];
        for (const tab of await tabs.all()) {
          const year = await tab.textContent();
          await tab.click();
          await expect(tab).toHaveAttribute("aria-selected", "true");
          const found = await seriousIssues(page, "#logistics");
          issues.push(...found.map((issue) => `${year}: ${issue}`));
        }

        expect(issues).toEqual([]);
      });

      // axe skips a hidden role, and each skill lights other places, so each step and each
      // skill is chosen in turn and checked (T14: the page checks pass in every step and
      // skill state).
      test("/portfolio/experience/: axe finds no serious or critical issue in any role step or skill (test 9)", async ({
        page,
      }) => {
        // More than 40 axe runs, one for each step and skill, take longer than the 30 s default
        // when every test runs at once.
        test.slow();
        await page.goto("experience/");
        await page.waitForLoadState("networkidle");
        const parts = [
          {
            section: "#pagesuite",
            buttons: page
              .locator("#pagesuite")
              .getByRole("group")
              .getByRole("button"),
          },
          {
            section: "#skills",
            buttons: page.locator("#skills button[aria-pressed]"),
          },
        ];

        const issues: string[] = [];
        for (const { section, buttons } of parts) {
          await expect(buttons.first()).toBeVisible();
          for (const button of await buttons.all()) {
            const choice = await button.textContent();
            await button.click();
            await expect(button).toHaveAttribute("aria-pressed", "true");
            const found = await seriousIssues(page, section);
            issues.push(...found.map((issue) => `${choice}: ${issue}`));
          }
        }

        expect(issues).toEqual([]);
      });

      for (const address of everyAddress) {
        test(`/portfolio/${address}: axe finds no serious or critical issue (test 9)`, async ({
          page,
        }) => {
          await page.goto(address);
          await page.waitForLoadState("networkidle");

          expect(await seriousIssues(page)).toEqual([]);

          // The open phone menu is a state of its own.
          if (name === "phone") {
            await page.getByRole("button", { name: "Menu" }).click();
            await expect(
              page.getByRole("navigation", { name: "Menu" }),
            ).toBeVisible();
            // The rows fade in one after another. Axe checks the open menu, not a row
            // part-way through its fade, which fails colour contrast.
            await expect
              .poll(() => runningTransitions(page, "#site-menu"))
              .toBe(0);
            expect(await seriousIssues(page, "#site-menu")).toEqual([]);
          }
        });

        test(`/portfolio/${address}: the keyboard reaches every link and control, with focus shown (test 11)`, async ({
          page,
        }) => {
          await page.goto(address);
          await page.waitForLoadState("networkidle");
          const targets = await markKeyboardTargets(page);
          expect(targets).toBeGreaterThan(0);

          const reached = await tabThroughPage(page, targets);

          expect(reached.size).toBe(targets);
          for (const [target, ringShows] of reached) {
            expect(ringShows, `focus ring on keyboard target ${target}`).toBe(
              true,
            );
          }
        });
      }

      test.describe("with reduced motion", () => {
        // A drawing that plays on view waits unseen until it is scrolled to, and axe skips
        // text it cannot see. With reduced motion each drawing shows its finished state.
        test.use({ reducedMotion: "reduce" });

        for (const address of everyAddress) {
          test(`/portfolio/${address}: axe finds no serious or critical issue in the finished drawings (test 9)`, async ({
            page,
          }) => {
            await page.goto(address);
            await page.waitForLoadState("networkidle");

            expect(await seriousIssues(page)).toEqual([]);
          });
        }
      });

      test("the keyboard can use the theme toggle and follow a link", async ({
        page,
      }) => {
        await page.goto("");
        const html = page.locator("html");
        await expect(html).toHaveAttribute("data-theme", theme);

        // The pre-rendered button works only once the page has hydrated. A press before
        // that does nothing, so the test presses again until the theme changes.
        const toggle = page.getByRole("button", { name: /^Switch to/ });
        await expect(async () => {
          await toggle.focus();
          await page.keyboard.press("Enter");
          await expect(html).toHaveAttribute(
            "data-theme",
            theme === "light" ? "dark" : "light",
            { timeout: 500 },
          );
        }).toPass();

        await page.goto("experience/");
        await page.getByRole("link", { name: "Oliver Bourne" }).focus();
        await page.keyboard.press("Enter");
        await expect(page).toHaveURL(/\/portfolio\/$/);
      });
    });
  }
}
