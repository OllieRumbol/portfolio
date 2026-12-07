// The Projects page's index and its JWT Validator and Draughts Game case studies (T15;
// spec section 6.1.5; plan section 3.6).
import { expect, test } from "@playwright/test";
import { caseStudies } from "../src/content/projects.ts";

const address = "projects/";

test("each tile in the index goes to its case study", async ({ page }) => {
  await page.goto(address);
  const index = page.getByRole("navigation", { name: "Projects on this page" });

  for (const study of caseStudies) {
    await index.getByRole("link", { name: new RegExp(study.name) }).click();

    await expect(page).toHaveURL(new RegExp(`#${study.id}$`));
    await expect(
      page.getByRole("heading", { level: 2, name: study.name }),
    ).toBeInViewport();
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

    // Replay starts the drawing again from the start, so its animations restart.
    await page.waitForTimeout(500);
    await draughts
      .getByRole("button", { name: "Replay the Draughts Game drawing" })
      .click();
    const times = await drawing.evaluate((element) =>
      element
        .getAnimations({ subtree: true })
        .map((animation) => animation.currentTime as number),
    );

    expect(times.length).toBeGreaterThan(0);
    expect(times.every((time) => time < 400)).toBe(true);
    await expect(drawing).toHaveAttribute("data-play", "playing");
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
