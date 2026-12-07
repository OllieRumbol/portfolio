// The Projects page's index and its JWT Validator and Draughts Game case studies (T15;
// spec section 6.1.5; plan section 3.6).
import { expect, test } from "@playwright/test";
import { caseStudies } from "../src/content/projects.ts";

const address = "projects/";

// html's scroll-padding-top in src/styles/base.css: the space the sticky top bar takes.
const scrollPadding = 80;

test("each tile in the index goes to its case study", async ({ page }) => {
  await page.goto(address);
  const index = page.getByRole("navigation", { name: "Projects on this page" });

  for (const study of caseStudies) {
    await index.getByRole("link", { name: new RegExp(study.name) }).click();

    await expect(page).toHaveURL(new RegExp(`#${study.id}$`));
    await expect(
      page.getByRole("heading", { level: 2, name: study.name }),
    ).toBeInViewport();
    // The section stops just under the top bar, at the page's scroll padding, and no
    // lower (the design review found 80 px more).
    await expect
      .poll(() =>
        page
          .locator(`#${study.id}`)
          .evaluate((section) =>
            Math.round(section.getBoundingClientRect().top),
          ),
      )
      .toBe(scrollPadding);
  }
});

test.describe("the drawings", () => {
  test("play when they come on screen, and Replay plays one again", async ({
    page,
  }) => {
    await page.goto(address);
    const draughts = page.locator("#draughts");
    const drawing = draughts.locator("figure [data-play]");

    await draughts.scrollIntoViewIfNeeded();
    await expect(drawing).toHaveAttribute("data-play", "playing");

    // Replay goes back to the start pose, then plays: record each change of data-play.
    await drawing.evaluate((element) => {
      const steps: string[] = [];
      new MutationObserver((records) => {
        for (const record of records) steps.push(record.oldValue ?? "");
      }).observe(element, {
        attributeFilter: ["data-play"],
        attributeOldValue: true,
      });
      (window as unknown as { replaySteps: string[] }).replaySteps = steps;
    });
    await draughts
      .getByRole("button", { name: "Replay the Draughts Game drawing" })
      .click();

    await expect
      .poll(() =>
        page.evaluate(
          () => (window as unknown as { replaySteps: string[] }).replaySteps,
        ),
      )
      .toEqual(["playing", "waiting"]);
    await expect(drawing).toHaveAttribute("data-play", "playing");
    expect(
      await drawing.evaluate(
        (element) => element.getAnimations({ subtree: true }).length,
      ),
    ).toBeGreaterThan(0);
  });

  test("the how-it's-built diagram plays when it comes on screen", async ({
    page,
  }) => {
    await page.goto(address);
    const flow = page.locator("#jwt div[data-play]:has(h4)");

    await flow.scrollIntoViewIfNeeded();

    await expect(flow).toHaveAttribute("data-play", "playing");
  });
});

// The Replay button appears only with JavaScript. The caption keeps room for it, so the
// story below does not move when the page loads (the code review found 11 px).
test("the caption is as high with JavaScript as without", async ({
  browser,
  baseURL,
}) => {
  const heights: number[] = [];
  for (const javaScriptEnabled of [false, true]) {
    const context = await browser.newContext({
      baseURL,
      javaScriptEnabled,
      viewport: { width: 800, height: 900 },
    });
    const page = await context.newPage();
    await page.goto(address);
    if (javaScriptEnabled) {
      await expect(page.locator("#jwt figcaption button")).toBeVisible();
    }
    const caption = page.locator("#jwt figcaption");
    heights.push(
      await caption.evaluate(
        (element) => element.getBoundingClientRect().height,
      ),
    );
    await context.close();
  }

  expect(heights[1]).toBeCloseTo(heights[0], 0);
});

// From T9: on a 360 px phone the Draughts board was wider than its box, by 12 px.
test("the Draughts board fits its box on a 360 px phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(address);
  const visual = page.locator("#draughts figure [role=img]");

  // The space inside the box's padding, where the board must fit.
  const sizes = await visual.evaluate((box) => {
    const style = getComputedStyle(box);
    return {
      box:
        box.getBoundingClientRect().width -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight) -
        parseFloat(style.borderLeftWidth) -
        parseFloat(style.borderRightWidth),
      board: box.firstElementChild!.getBoundingClientRect().width,
    };
  });

  expect(sizes.board).toBeLessThanOrEqual(sizes.box);
});

// The frame's corner is the drawing's corner plus the gap between them, so the band round
// the drawing is as wide at the corner as along the sides.
test("the band round each drawing is as wide at the corner as along the sides", async ({
  page,
}) => {
  await page.goto(address);
  const frames = page.locator("figure:has([role=img])");
  await expect(frames).not.toHaveCount(0);

  for (const frame of await frames.all()) {
    const corner = await frame.evaluate((outer) => {
      const inner = outer.querySelector("[role=img]")!;
      const gap =
        inner.getBoundingClientRect().left - outer.getBoundingClientRect().left;
      return {
        outer: parseFloat(getComputedStyle(outer).borderTopLeftRadius),
        inner: parseFloat(getComputedStyle(inner).borderTopLeftRadius),
        gap,
      };
    });

    expect(corner.outer).toBeCloseTo(corner.inner + corner.gap, 0);
  }
});
