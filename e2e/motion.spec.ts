// Test 7: with reduced motion, nothing animates and every drawing shows its finished state
// (spec section 6.5, item 9). Drawings also show their finished state without JavaScript
// and without IntersectionObserver (spec sections 6.5 item 10 and 6.7, plan section 4).
//
// A drawing marks its state in data-play (src/hooks/usePlayOnView.ts). The pages have no
// drawings yet, so these checks start to bite when the first drawing arrives.
import { expect, test, type Page } from "@playwright/test";
import { everyAddress, themes } from "./everyPage.ts";

// Running animations and transitions, CSS ones included.
async function runningAnimations(page: Page) {
  return page.evaluate(() =>
    document
      .getAnimations()
      .filter((animation) => animation.playState === "running")
      .map((animation) => {
        const target = (animation.effect as KeyframeEffect | null)?.target;
        // getAttribute, because an SVG element's className is not a string.
        return `${animation.constructor.name} on ${target?.nodeName ?? "?"}.${
          target?.getAttribute("class") ?? ""
        }`;
      }),
  );
}

async function unfinishedDrawings(page: Page) {
  return page
    .locator('[data-play]:not([data-play="finished"])')
    .evaluateAll((drawings) => drawings.map((drawing) => drawing.outerHTML));
}

for (const theme of themes) {
  test.describe(`motion, in ${theme}`, () => {
    test.use({ colorScheme: theme });

    test.describe("with reduced motion (test 7)", () => {
      test.use({ reducedMotion: "reduce" });

      for (const address of everyAddress) {
        test(`/portfolio/${address}: nothing animates, and every drawing is finished`, async ({
          page,
        }) => {
          await page.goto(address);
          await page.waitForLoadState("networkidle");

          expect(await runningAnimations(page)).toEqual([]);
          expect(await unfinishedDrawings(page)).toEqual([]);

          // The theme icons move when the theme changes, unless motion is reduced.
          await page.getByRole("button", { name: /^Switch to/ }).click();
          expect(await runningAnimations(page)).toEqual([]);
        });
      }
    });

    test.describe("without IntersectionObserver", () => {
      for (const address of everyAddress) {
        test(`/portfolio/${address}: every drawing is finished, with no error`, async ({
          page,
        }) => {
          const errors: string[] = [];
          page.on("pageerror", (error) => errors.push(error.message));
          await page.addInitScript(() => {
            // @ts-expect-error: a browser without IntersectionObserver.
            delete window.IntersectionObserver;
          });

          await page.goto(address);
          await page.waitForLoadState("networkidle");

          expect(
            await page.evaluate(() => "IntersectionObserver" in window),
          ).toBe(false);
          expect(await unfinishedDrawings(page)).toEqual([]);
          expect(errors).toEqual([]);
        });
      }
    });

    test.describe("without JavaScript", () => {
      test.use({ javaScriptEnabled: false });

      for (const address of everyAddress) {
        test(`/portfolio/${address}: every drawing is finished`, async ({
          page,
        }) => {
          await page.goto(address);

          expect(await unfinishedDrawings(page)).toEqual([]);
        });
      }
    });
  });
}
