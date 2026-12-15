// Test 8: the layout check, at the ten widths in plan section 7.2, on every page, in both
// themes and in every state a reader can choose (spec section 6.5, items 1 and 8; plan
// section 7.1).
import { expect, test } from "@playwright/test";
import { everyAddress, themes } from "./everyPage.ts";
import {
  findLayoutFaults,
  layoutFaultsInEveryState,
  sideMargin,
  type FaultKind,
} from "./layoutFaults.ts";

const widths = [360, 375, 600, 760, 840, 900, 1024, 1100, 1280, 1600];

// A check that finds nothing proves little, so each fault kind has a small page that has
// that fault and no other. clean.html has none, though it has things that look close.
test.describe("the layout check finds each kind of fault (test 8)", () => {
  test.use({ viewport: { width: 375, height: 812 } });
  const fixture = (file: string) =>
    new URL(`fixtures/layout/${file}`, import.meta.url).href;

  test("clean.html has no fault", async ({ page }) => {
    await page.goto(fixture("clean.html"));

    expect(await layoutFaultsInEveryState(page)).toEqual([]);
  });

  const faultPages: { file: string; kind: FaultKind }[] = [
    { file: "overlap.html", kind: "overlap" },
    { file: "text-overflow.html", kind: "text overflow" },
    { file: "uneven-row.html", kind: "uneven row" },
    { file: "wrapped-button.html", kind: "wrapped button" },
    { file: "wrapped-label.html", kind: "wrapped label" },
    { file: "side-margin.html", kind: "side margin" },
    { file: "sideways-scroll.html", kind: "sideways scroll" },
  ];
  for (const { file, kind } of faultPages) {
    test(`${file} has one fault: ${kind}`, async ({ page }) => {
      await page.goto(fixture(file));

      const faults = await page.evaluate(findLayoutFaults, sideMargin);

      expect(faults.map((fault) => fault.kind)).toEqual([kind]);
    });
  }

  test("tab-panel.html has a fault only in its second tab", async ({
    page,
  }) => {
    await page.goto(fixture("tab-panel.html"));

    const faults = await layoutFaultsInEveryState(page);

    expect(faults).toHaveLength(1);
    expect(faults[0]).toMatch(/^with "2026": side margin: p\.edge/);
  });

  test("pressed-button.html has a fault only with its second button pressed", async ({
    page,
  }) => {
    await page.goto(fixture("pressed-button.html"));

    const faults = await layoutFaultsInEveryState(page);

    expect(faults).toHaveLength(1);
    expect(faults[0]).toMatch(/^with "Two": side margin: p#two\.edge/);
  });

  test("details.html has a fault only with its details open", async ({
    page,
  }) => {
    await page.goto(fixture("details.html"));

    const faults = await layoutFaultsInEveryState(page);

    expect(faults).toHaveLength(1);
    expect(faults[0]).toMatch(/^with details open: side margin: p\.edge/);
  });
});

for (const theme of themes) {
  for (const width of widths) {
    test.describe(`the layout at ${width} px, in ${theme} (test 8)`, () => {
      // Reduced motion, so drawings show their finished state and nothing moves while
      // the check measures it (src/hooks/usePlayOnView.ts).
      test.use({
        colorScheme: theme,
        reducedMotion: "reduce",
        viewport: { width, height: 900 },
      });

      for (const address of everyAddress) {
        test(`/portfolio/${address} has no layout fault`, async ({ page }) => {
          await page.goto(address);
          await page.waitForLoadState("networkidle");
          await page.evaluate(() => document.fonts.ready);

          expect(await layoutFaultsInEveryState(page)).toEqual([]);
        });
      }
    });
  }
}
