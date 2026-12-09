// The not-found page (T19; spec section 6.1.7, item 4 and section 6.5, item 5; plan
// section 3.5, "Unknown addresses"). Test 5 in pages.spec.ts checks its status, title
// and home link.
import { expect, test, type Page } from "@playwright/test";
import { notFoundPage } from "../src/content/site.ts";

type Point = { x: number; y: number };
type Box = { left: number; right: number; top: number; bottom: number };

// Where the target and the arrow are drawn, in page pixels. The digits are measured as
// the mock-up measured them, with the font that loaded.
async function drawing(page: Page) {
  return page.evaluate(async () => {
    await document.fonts.ready;
    const digits = [
      ...document.querySelectorAll("main > p[aria-hidden] > span"),
    ] as HTMLElement[];

    // The ink of a digit: its centre, and the box round what the font draws.
    const ink = (digit: HTMLElement, character: string) => {
      const style = getComputedStyle(digit);
      const pen = document.createElement("canvas").getContext("2d")!;
      pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const metrics = pen.measureText(character);

      const probe = document.createElement("span");
      probe.style.cssText =
        "display:inline-block;width:0;height:0;vertical-align:baseline";
      digit.appendChild(probe);
      const baseline = probe.getBoundingClientRect().top;
      probe.remove();

      const left = digit.getBoundingClientRect().left;
      const box = {
        left: left - metrics.actualBoundingBoxLeft,
        right: left + metrics.actualBoundingBoxRight,
        top: baseline - metrics.actualBoundingBoxAscent,
        bottom: baseline + metrics.actualBoundingBoxDescent,
      };
      const centre = {
        x: (box.left + box.right) / 2,
        y: (box.top + box.bottom) / 2,
      };
      return { box, centre };
    };

    const [firstFour, zero, lastFour] = digits;
    const circles = [...zero.querySelectorAll("svg circle")];
    const radius = (circle: Element) =>
      circle.getBoundingClientRect().width / 2;
    const dot = circles[3].getBoundingClientRect();

    // Points along the outline of every part of the arrow, read from the drawing, so the
    // check follows the arrow if its drawing changes. The tip, at 0,0 in the arrow's own
    // drawing, comes first.
    const head = zero.querySelector("svg path") as SVGGeometryElement;
    const parts = [...head.parentElement!.children] as SVGGeometryElement[];
    const toPage = (part: SVGGeometryElement, x: number, y: number) => {
      const point = new DOMPoint(x, y).matrixTransform(part.getScreenCTM()!);
      return { x: point.x, y: point.y };
    };
    const arrow = [toPage(head, 0, 0)];
    for (const part of parts) {
      const length = part.getTotalLength();
      for (let along = 0; along <= length; along += 1) {
        const { x, y } = part.getPointAtLength(along);
        arrow.push(toPage(part, x, y));
      }
    }

    return {
      zeroCentre: ink(zero, "0").centre,
      dotCentre: { x: dot.left + dot.width / 2, y: dot.top + dot.height / 2 },
      outerRing: radius(circles[0]),
      middleRing: radius(circles[1]),
      fours: [ink(firstFour, "4").box, ink(lastFour, "4").box],
      topBar: document.querySelector("header")!.getBoundingClientRect().bottom,
      arrow,
    };
  });
}

function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function inside(point: Point, box: Box) {
  return (
    point.x >= box.left &&
    point.x <= box.right &&
    point.y >= box.top &&
    point.y <= box.bottom
  );
}

test.describe("the 404 (spec section 6.5, item 5)", () => {
  test.use({ reducedMotion: "reduce" });

  for (const width of [360, 375, 640, 900, 1280, 1600]) {
    test(`at ${width} px, the target sits on the 0, and the arrow lands in the outer ring, clear of the top bar and both 4s`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("no-such-page");

      const {
        zeroCentre,
        dotCentre,
        outerRing,
        middleRing,
        fours,
        topBar,
        arrow,
      } = await drawing(page);
      const tip = arrow[0];

      expect(distance(dotCentre, zeroCentre)).toBeLessThan(1);
      expect(distance(tip, dotCentre)).toBeGreaterThan(middleRing);
      expect(distance(tip, dotCentre)).toBeLessThan(outerRing);
      for (const point of arrow) {
        expect(point.y).toBeGreaterThan(topBar);
        for (const four of fours) {
          expect(inside(point, four)).toBe(false);
        }
      }
    });
  }
});

test.describe("the arrow", () => {
  test.use({ reducedMotion: "no-preference" });

  // The arrow's flight, while it runs.
  async function flights(page: Page) {
    return page.evaluate(() =>
      document
        .getAnimations()
        .filter(
          (animation) =>
            animation instanceof CSSAnimation &&
            animation.animationName.includes("flight"),
        )
        .map((animation) => animation.playState),
    );
  }

  test("flies when the page loads, and again when the reader hovers over the 404", async ({
    page,
  }) => {
    await page.goto("no-such-page");

    await expect.poll(() => flights(page)).toContain("running");
    await expect.poll(() => flights(page)).not.toContain("running");

    await page.locator("main > p[aria-hidden]").hover();

    await expect.poll(() => flights(page)).toContain("running");
  });

  test("does not fly again when the pointer passes beside the 404", async ({
    page,
  }) => {
    await page.goto("no-such-page");
    await expect.poll(() => flights(page)).toContain("running");
    await expect.poll(() => flights(page)).not.toContain("running");

    // Each new shot draws the arrow again, so a marked arrow shows there was none.
    const code = page.locator("main > p[aria-hidden]");
    await code.locator("svg > g").evaluate((shot) => {
      shot.setAttribute("data-first-shot", "");
    });
    const firstShot = page.locator("[data-first-shot]");

    // 40 px to the left of the first 4, on the same line.
    const firstFour = (await code.locator("span").first().boundingBox())!;
    await page.mouse.move(firstFour.x - 40, firstFour.y + firstFour.height / 2);
    await expect(firstShot).toHaveCount(1);

    // The 404 itself does shoot again, so the check above can see a new shot.
    await code.hover();
    await expect(firstShot).toHaveCount(0);
  });
});

test.describe("the address the reader asked for (plan section 3.5)", () => {
  for (const address of ["no-such-page", "projects/no-such-project/"]) {
    test(`/portfolio/${address} is shown after the page hydrates`, async ({
      page,
    }) => {
      await page.goto(address);

      await expect(page.locator("main code")).toHaveText(
        `/portfolio/${address}`,
      );
    });
  }

  // The address is shown as the browser sends it, percent-encoded, and as text.
  test("an address with encoded markup in it is shown as text", async ({
    page,
  }) => {
    await page.goto("%3Cimg%20src=x%3E");

    await expect(page.locator("main code")).toHaveText(
      "/portfolio/%3Cimg%20src=x%3E",
    );
    await expect(page.locator("main img")).toHaveCount(0);
  });

  // The page clips anything wider than the screen, so the page would not scroll. The
  // address is checked instead: every line of it is inside the screen.
  test("a long address with no break in it wraps inside the screen at 360 px", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("a".repeat(200));
    await expect(page.locator("main code")).toBeVisible();

    const { lines, screen } = await page.evaluate(() => ({
      lines: [...document.querySelector("main code")!.getClientRects()].map(
        ({ left, right }) => ({ left, right }),
      ),
      screen: document.documentElement.clientWidth,
    }));
    expect(lines.length).toBeGreaterThan(1);
    for (const { left, right } of lines) {
      expect(left).toBeGreaterThanOrEqual(0);
      expect(right).toBeLessThanOrEqual(screen);
    }
  });

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test("the page says this address", async ({ page }) => {
      await page.goto("no-such-page");

      await expect(page.locator("main")).toContainText(
        `${notFoundPage.noPageAt} ${notFoundPage.thisAddress}.`,
      );
      await expect(page.locator("main code")).toHaveCount(0);
    });
  });
});

test("links to the home page and the three other pages", async ({ page }) => {
  await page.goto("no-such-page");

  const links = page.getByRole("main").getByRole("link");
  await expect(links).toHaveCount(1 + notFoundPage.pages.length);
  await expect(
    page.getByRole("link", { name: notFoundPage.home }),
  ).toHaveAttribute("href", "/portfolio/");
  for (const { label, href, text } of notFoundPage.pages) {
    await expect(
      page.getByRole("main").getByRole("link", { name: `${label} ${text}` }),
    ).toHaveAttribute("href", `/portfolio${href}`);
  }

  await page
    .getByRole("main")
    .getByRole("link", { name: /^Claude/ })
    .click();
  await expect(page).toHaveURL(/\/portfolio\/claude\/$/);
});
