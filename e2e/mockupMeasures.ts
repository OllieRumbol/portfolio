// Test 12: a page's main measurements match its mock-up at 1280 px and 375 px: the content
// width, the title sizes, the card radii and the grid columns (spec section 6.5, item 5;
// plan section 7.2). Each page task names the parts to compare, as pairs of selectors.
import type { Locator, Page } from "@playwright/test";

export type Measure =
  "content width" | "title size" | "card radius" | "grid columns";

// One part of the page and the same part in the mock-up, found with a CSS selector each.
// The first match counts.
export type Part = {
  measure: Measure;
  name: string;
  mockup: string;
  page: string;
};

export const mockupWidths = [1280, 375];

// The approved mock-ups (spec section 6.5, item 5), such as "d-modern-v3.html".
export function mockupAddress(file: string) {
  return new URL(`../docs/design/mockups/${file}`, import.meta.url).href;
}

// Sizes that the browser rounds may differ by a fraction of a pixel.
const tolerance = 0.5;

// The measure in pixels. Grid columns give one number for each column.
function measureIn(element: Element, measure: Measure): number[] {
  const style = getComputedStyle(element);
  switch (measure) {
    case "content width":
      return [
        element.clientWidth -
          parseFloat(style.paddingLeft) -
          parseFloat(style.paddingRight),
      ];
    case "title size":
      return [parseFloat(style.fontSize)];
    case "card radius":
      return [parseFloat(style.borderTopLeftRadius)];
    case "grid columns":
      return style.gridTemplateColumns === "none"
        ? []
        : style.gridTemplateColumns.split(" ").map(parseFloat);
  }
}

async function measurePart(found: Locator, measure: Measure) {
  if ((await found.count()) === 0) return null;
  return found.evaluate(measureIn, measure);
}

function describe(values: number[] | null) {
  if (values === null) return "not found";
  if (values.length === 0) return "no grid";
  return values.map((value) => `${Math.round(value * 10) / 10} px`).join(" ");
}

function isSame(page: number[], mockup: number[]) {
  return (
    page.length === mockup.length &&
    page.every((value, index) => Math.abs(value - mockup[index]) <= tolerance)
  );
}

// Every difference between the page and its mock-up, as lines such as
// "1280 px, title size "Section title": page 32 px, mock-up 46.4 px".
// The mock-up opens offline: its web fonts do not load, and the four measures do not
// depend on the font.
export async function differencesFromMockup(
  page: Page,
  address: string,
  mockup: string,
  parts: Part[],
) {
  const differences: string[] = [];
  const mockupPage = await page.context().newPage();
  await mockupPage.route(/^https?:/, (route) => route.abort());

  try {
    for (const width of mockupWidths) {
      const viewport = { width, height: 900 };
      await page.setViewportSize(viewport);
      await mockupPage.setViewportSize(viewport);
      await page.goto(address);
      await mockupPage.goto(mockup);

      for (const { measure, name, mockup: inMockup, page: inPage } of parts) {
        const pageValue = await measurePart(
          page.locator(inPage).first(),
          measure,
        );
        const mockupValue = await measurePart(
          mockupPage.locator(inMockup).first(),
          measure,
        );
        const bothFound = pageValue !== null && mockupValue !== null;
        if (!bothFound || !isSame(pageValue, mockupValue)) {
          differences.push(
            `${width} px, ${measure} "${name}": page ${describe(pageValue)}, mock-up ${describe(mockupValue)}`,
          );
        }
      }
    }
  } finally {
    await mockupPage.close();
  }

  return differences;
}
