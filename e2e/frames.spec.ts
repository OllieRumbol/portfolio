// A frame round a rounded box has the box's corner plus the gap between them, so the band
// round the box is as wide at the corner as along the sides (owner, 2026-12-07 for the
// Projects page and 2026-12-08 for the home page and the Experience page).
import { expect, test } from "@playwright/test";

const frames = [
  {
    name: "each home project card",
    address: "",
    frame: "main article",
    inner: "[role=img]",
  },
  {
    name: "the Experience career timeline",
    address: "experience/",
    frame: 'section[aria-label="Career, drawn to scale"]',
    inner: "ol a",
  },
  {
    name: "each Projects drawing frame",
    address: "projects/",
    frame: "figure:has([role=img])",
    inner: "[role=img]",
  },
  {
    name: "each earlier project card",
    address: "projects/",
    frame: "#earlier article",
    inner: "[role=img]",
  },
];

// The timeline's padding grows with the screen from 16 px to 28 px, so its corner is
// checked at a phone width, a middle width and a desktop width.
const widths = [375, 900, 1280];

for (const { name, address, frame, inner } of frames) {
  for (const width of widths) {
    test(`the band round ${name} is as wide at the corner as along the sides at ${width} px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(address);
      const outers = page.locator(frame);
      await expect(outers).not.toHaveCount(0);

      for (const outer of await outers.all()) {
        const corner = await outer.evaluate((outerBox, innerSelector) => {
          const innerBox = outerBox.querySelector(innerSelector)!;
          const gap =
            innerBox.getBoundingClientRect().left -
            outerBox.getBoundingClientRect().left;
          return {
            outer: parseFloat(getComputedStyle(outerBox).borderTopLeftRadius),
            inner: parseFloat(getComputedStyle(innerBox).borderTopLeftRadius),
            gap,
          };
        }, inner);

        expect(corner.outer).toBeCloseTo(corner.inner + corner.gap, 0);
      }
    });
  }
}
