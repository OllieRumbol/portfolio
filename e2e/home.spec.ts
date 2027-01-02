// The home page (T10 to T12; spec sections 6.1.1, 6.2 and 6.5, item 5).
import { expect, test, type Page } from "@playwright/test";
import { careerBlocks } from "../src/content/experience.ts";
import { contactLabel } from "../src/content/site.ts";
import { testimonials } from "../src/content/testimonials.ts";
import { blockMonths, monthOf } from "../src/lib/months.ts";

// The centre of the "o" as the font draws it, and the centre of the target's dot, in page
// pixels. The letter is measured as the mock-up measured it, with the font that loaded.
async function centres(page: Page) {
  return page.evaluate(async () => {
    await document.fonts.ready;
    const letter = document.querySelector("h1 svg")!
      .parentElement as HTMLElement;
    const style = getComputedStyle(letter);
    const size = parseFloat(style.fontSize);
    const pen = document.createElement("canvas").getContext("2d")!;
    pen.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
    const ink = pen.measureText("o");

    const probe = document.createElement("span");
    probe.style.cssText =
      "display:inline-block;width:0;height:0;vertical-align:baseline";
    letter.appendChild(probe);
    const baseline = probe.getBoundingClientRect().top;
    probe.remove();

    const box = letter.getBoundingClientRect();
    const letterCentre = {
      x:
        box.left + (ink.actualBoundingBoxRight - ink.actualBoundingBoxLeft) / 2,
      y:
        baseline -
        (ink.actualBoundingBoxAscent - ink.actualBoundingBoxDescent) / 2,
    };

    const dot = letter
      .querySelector("svg circle:last-of-type")!
      .getBoundingClientRect();
    const dotCentre = {
      x: dot.left + dot.width / 2,
      y: dot.top + dot.height / 2,
    };

    // The arrow's tip is at 0,0 in the arrow's own drawing, and its tail at 66,0.
    const point = letter.querySelector("svg path") as SVGGraphicsElement;
    const tip = new DOMPoint(0, 0).matrixTransform(point.getScreenCTM()!);
    const tail = new DOMPoint(66, 0).matrixTransform(point.getScreenCTM()!);

    return {
      letterCentre,
      dotCentre,
      tip: { x: tip.x, y: tip.y },
      tail: { x: tail.x, y: tail.y },
    };
  });
}

function distance(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

test.describe("the title", () => {
  test.use({ reducedMotion: "reduce" });

  for (const width of [360, 375, 900, 1280, 1600]) {
    test(`at ${width} px, the target sits on the centre of the "o", and the arrow lands in it from above-right`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("");

      const { letterCentre, dotCentre, tip, tail } = await centres(page);

      // Chromium puts the letter's baseline on a whole pixel. With the name at 90 px on a
      // 360 px phone, that moves the "o" about 1.6 px from the place the em sizes give. The
      // target's dot is about 10 px across there, so 2 px cannot be seen.
      expect(distance(dotCentre, letterCentre)).toBeLessThan(2);
      expect(distance(tip, dotCentre)).toBeLessThan(1);
      // Spec section 6.5, item 5: on a phone as on desktop, the arrow comes from above-right.
      expect(tail.x).toBeGreaterThan(tip.x);
      expect(tail.y).toBeLessThan(tip.y);
    });
  }

  // Spec section 6.5, item 5: on a phone "Oliver" and "Bourne" are on two lines.
  for (const [width, lines] of [
    [360, 2],
    [640, 2],
    [641, 1],
    [1280, 1],
  ] as const) {
    test(`at ${width} px, the name is on ${lines} line(s)`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("");

      // The first and last letters of the drawn name are on the same line, or not.
      const sameLine = await page.evaluate(async () => {
        await document.fonts.ready;
        const drawn = document.querySelector("h1 span[aria-hidden]")!;
        const letters = document.createTreeWalker(drawn, NodeFilter.SHOW_TEXT);
        const texts: Text[] = [];
        while (letters.nextNode()) texts.push(letters.currentNode as Text);
        const topOf = (text: Text) => {
          const range = document.createRange();
          range.selectNodeContents(text);
          return range.getBoundingClientRect().top;
        };
        return Math.abs(topOf(texts[0]) - topOf(texts.at(-1)!)) < 1;
      });

      expect(sameLine ? 1 : 2).toBe(lines);
    });
  }

  // The owner, 2027-01-02: a tablet's one-line name is not much smaller than the phone's
  // two-line name, and it grows with the screen from there.
  test("from 641 px, the name is at least 96 px and grows with the screen", async ({
    page,
  }) => {
    const sizes: number[] = [];
    for (const width of [641, 700, 800, 1024, 1280, 1600]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("");
      sizes.push(
        await page
          .getByRole("heading", { level: 1 })
          .evaluate((title) => parseFloat(getComputedStyle(title).fontSize)),
      );
    }

    expect(sizes[0]).toBeGreaterThanOrEqual(96);
    expect(sizes).toEqual([...sizes].sort((a, b) => a - b));
  });

  test("reads as the name", async ({ page }) => {
    await page.goto("");

    await expect(
      page.getByRole("heading", { level: 1, name: "Oliver Bourne" }),
    ).toBeVisible();
  });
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

  test("flies when the page loads, and again when the reader hovers over the name", async ({
    page,
  }) => {
    await page.goto("");

    await expect.poll(() => flights(page)).toContain("running");
    await expect.poll(() => flights(page)).not.toContain("running");

    await page.getByRole("heading", { level: 1 }).hover();

    await expect.poll(() => flights(page)).toContain("running");
  });

  // Spec section 6.5, item 5: on a phone the flight stays below "Oliver". The flight is
  // held at each step while it is visible, and the arrow's top is checked against the
  // foot of the letters, their baseline.
  for (const width of [360, 412, 640]) {
    test(`at ${width} px, the arrow never crosses "Oliver" as it flies in`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("");
      await expect.poll(() => flights(page)).toContain("running");

      const gaps = await page.evaluate(async () => {
        await document.fonts.ready;
        const drawn = document.querySelector("h1 span[aria-hidden]")!;
        const probe = document.createElement("span");
        probe.style.cssText =
          "display:inline-block;width:0;height:0;vertical-align:baseline";
        drawn.insertBefore(probe, drawn.firstChild!.nextSibling);
        const foot = probe.getBoundingClientRect().top;
        probe.remove();

        const flight = document
          .getAnimations()
          .find(
            (animation) =>
              animation instanceof CSSAnimation &&
              animation.animationName.includes("flight"),
          )!;
        const arrow = document.querySelector("h1 svg > g > g:last-child")!;
        const duration = flight.effect!.getTiming().duration as number;
        const delay = flight.effect!.getTiming().delay ?? 0;
        flight.pause();

        // From when it shows (8 %) until it lands (30 %).
        const result: number[] = [];
        for (let step = 0.08; step <= 0.3; step += 0.02) {
          flight.currentTime = delay + duration * step;
          result.push(arrow.getBoundingClientRect().top - foot);
        }
        return result;
      });

      expect(Math.min(...gaps)).toBeGreaterThan(0);
    });
  }

  test("does not fly again when the pointer passes beside the name", async ({
    page,
  }) => {
    await page.goto("");
    await expect.poll(() => flights(page)).toContain("running");
    await expect.poll(() => flights(page)).not.toContain("running");

    // Each new shot draws the arrow again, so a marked arrow shows there was none.
    const arrow = page.locator("h1 svg > g");
    await arrow.evaluate((shot) => shot.setAttribute("data-first-shot", ""));
    const firstShot = page.locator("h1 svg > g[data-first-shot]");

    // The h1 is as wide as the page; its left end is empty.
    const title = page.getByRole("heading", { level: 1 });
    await title.hover({ position: { x: 4, y: 20 } });
    await expect(firstShot).toHaveCount(1);

    // The name itself does shoot again, so the check above can see a new shot.
    await title.hover();
    await expect(firstShot).toHaveCount(0);
  });
});

test.describe("on a phone at 375 px (spec section 6.2)", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("the summary, GitHub and LinkedIn are visible with no sideways scroll", async ({
    page,
  }) => {
    await page.goto("");
    const introduction = page.locator("main header");

    await expect(
      introduction.getByText(/^I build business systems/),
    ).toBeVisible();
    await expect(
      introduction.getByText(/^I work across the full stack/),
    ).toBeVisible();
    await expect(
      introduction.getByRole("link", { name: contactLabel }),
    ).toBeVisible();
    await expect(
      introduction.getByRole("link", { name: "GitHub" }),
    ).toBeVisible();

    const scrollsSideways = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    );
    expect(scrollsSideways).toBe(false);
  });
});

// The owner, 2027-01-02: on a laptop the whole introduction fits on the first screen, and the
// target's rings stay below the top bar.
for (const [width, height] of [
  [1280, 720],
  [1456, 732],
]) {
  test(`at ${width} x ${height}, the whole introduction is on the first screen`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("");

    const layout = await page.evaluate(() => ({
      barBottom: document.querySelector("body header")!.getBoundingClientRect()
        .bottom,
      ringsTop: document.querySelector("h1 svg")!.getBoundingClientRect().top,
      introductionBottom: document
        .querySelector("main > header > p:last-of-type")!
        .getBoundingClientRect().bottom,
    }));

    expect(layout.introductionBottom).toBeLessThanOrEqual(height);
    expect(layout.ringsTop).toBeGreaterThan(layout.barBottom);
  });
}

// The owner, 2027-01-02: the target's outer ring ends well above the first sentence.
for (const width of [360, 412, 768, 1024, 1456]) {
  test(`at ${width} px, the outer ring ends at least 20 px above the first sentence`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("");

    const gap = await page.evaluate(() => {
      const rings = [...document.querySelectorAll("h1 svg circle")].map(
        (circle) => circle.getBoundingClientRect(),
      );
      const outerRing = rings.reduce((largest, ring) =>
        ring.height > largest.height ? ring : largest,
      );
      const sentence = document.createRange();
      sentence.selectNodeContents(document.querySelector("main > header > p")!);
      return sentence.getClientRects()[0].top - outerRing.bottom;
    });

    expect(gap).toBeGreaterThanOrEqual(20);
  });
}

// The owner, 2027-01-02: on the narrowest phones the two contact buttons stay side by side,
// as at every other width, with their text inside them. The footer lists its links apart.
for (const address of ["", "projects/", "claude/"]) {
  for (const width of [360, 374]) {
    test(`at ${width} px on "/${address}", each pair of contact buttons is on one line`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(address);

      const pairs = await page.evaluate((label) => {
        const primaries = [...document.querySelectorAll("main a")].filter(
          (link) => link.textContent.trim() === label,
        );
        return primaries.map((primary) => {
          const buttons = [...primary.parentElement!.children];
          return {
            count: buttons.length,
            tops: buttons.map((button) => button.getBoundingClientRect().top),
            rightEdge: Math.max(
              ...buttons.map((button) => button.getBoundingClientRect().right),
            ),
            textFits: buttons.every(
              (button) => button.scrollWidth <= button.clientWidth,
            ),
          };
        });
      }, contactLabel);

      expect(pairs.length).toBeGreaterThan(0);
      for (const pair of pairs) {
        expect(pair.count).toBe(2);
        expect(Math.abs(pair.tops[0] - pair.tops[1])).toBeLessThan(1);
        expect(pair.rightEdge).toBeLessThanOrEqual(width);
        expect(pair.textFits).toBe(true);
      }
    });
  }
}

test.describe("the career strip", () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test("links each block to its part of the Experience page", async ({
    page,
  }) => {
    await page.goto("");
    const blocks = page.locator("section ol:has(> li > a) > li > a");

    await expect(blocks).toHaveCount(careerBlocks.length);
    for (const [index, block] of careerBlocks.entries()) {
      await expect(blocks.nth(index)).toHaveAttribute(
        "href",
        `/portfolio/experience/#${block.anchor}`,
      );
    }
  });

  test("shows a PageSuite role and its dates while the pointer is over its step", async ({
    page,
  }) => {
    await page.goto("");
    const pageSuite = page.locator('section ol a[href$="#pagesuite"]');
    const note = pageSuite.locator("small");

    await pageSuite.locator("i").nth(3).hover();
    await expect(note).toHaveText("Backend Team Lead, May 2022 – March 2023");

    await page.mouse.move(0, 0);
    await expect(note).toHaveText("Four roles, June 2020 – March 2023");
  });

  // The final year is narrowest at 901 px, just above the phone layout, and gets narrower
  // as the "now" block grows. January 2030 is about three years after the build.
  test("keeps the final year's text inside its block at 901 px in 2030", async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date(2030, 0, 15));
    await page.setViewportSize({ width: 901, height: 900 });
    await page.goto("");
    await expect(
      page.locator("section ol:has(> li > a) > li").last(),
    ).toBeVisible();

    const overflows = await page
      .locator('section ol a[href$="#education"]')
      .evaluate((block) => {
        const style = getComputedStyle(block);
        const box = block.getBoundingClientRect();
        const inner =
          box.right -
          parseFloat(style.borderRightWidth) -
          parseFloat(style.paddingRight);
        const range = document.createRange();
        range.selectNodeContents(block);
        return [...range.getClientRects()]
          .map((line) => line.right - inner)
          .filter((over) => over > 0.5);
      });

    expect(overflows).toEqual([]);
  });

  test("draws each block as wide as the time it lasted", async ({ page }) => {
    await page.goto("");
    const widths = await page
      .locator("section ol:has(> li > a) > li")
      .evaluateAll((items) =>
        items.map((item) => item.getBoundingClientRect().width),
      );

    // The reader's month, as the page uses it after hydration.
    const today = monthOf(new Date());
    const months = careerBlocks.map((block) => blockMonths(block, today));
    const totalWidth = widths.reduce((sum, width) => sum + width, 0);
    const totalMonths = months.reduce((sum, count) => sum + count, 0);

    const expected = months.map((count) => (count / totalMonths) * totalWidth);
    for (const [index, width] of widths.entries()) {
      expect(Math.abs(width - (expected[index] ?? 0))).toBeLessThan(1);
    }
  });
});

// T11: the three project cards (spec sections 6.1.5 and 6.5, items 5 and 6).
test.describe("the project cards", () => {
  test.use({
    viewport: { width: 1280, height: 900 },
    reducedMotion: "no-preference",
  });

  const cards = (page: Page) => page.locator("main article");
  const drawingIn = (page: Page, index: number) =>
    cards(page).nth(index).locator("[data-play]");

  test("each drawing plays while the pointer is over its card, and waits again after", async ({
    page,
  }) => {
    await page.goto("");

    for (const index of [0, 1, 2]) {
      await expect(drawingIn(page, index)).toHaveAttribute(
        "data-play",
        "waiting",
      );
      await cards(page).nth(index).getByRole("heading").hover();
      await expect(drawingIn(page, index)).toHaveAttribute(
        "data-play",
        "playing",
      );
      await page.mouse.move(0, 0);
      await expect(drawingIn(page, index)).toHaveAttribute(
        "data-play",
        "waiting",
      );
    }
  });

  test("a keyboard reader can reach each drawing and play it", async ({
    page,
  }) => {
    await page.goto("");
    await expect(drawingIn(page, 0)).toHaveAttribute("data-play", "waiting");

    const visual = cards(page).nth(1).getByRole("img");
    await visual.focus();
    await expect(visual).toBeFocused();
    await expect(drawingIn(page, 1)).toHaveAttribute("data-play", "playing");

    await page.keyboard.press("Tab");
    await expect(drawingIn(page, 1)).toHaveAttribute("data-play", "waiting");
    await expect(drawingIn(page, 2)).toHaveAttribute("data-play", "playing");
  });

  test("the cards in the row share one height, and their titles and tags line up", async ({
    page,
  }) => {
    await page.goto("");
    await expect(cards(page)).toHaveCount(3);

    const tops = (selector: string) =>
      cards(page).evaluateAll(
        (articles, selector) =>
          articles.map((article) => {
            const part = selector ? article.querySelector(selector)! : article;
            const box = part.getBoundingClientRect();
            return selector ? Math.round(box.top) : Math.round(box.height);
          }),
        selector,
      );

    const heights = await tops("");
    const titles = await tops("h2");
    const tags = await tops("h2 ~ div");
    expect(new Set(heights).size).toBe(1);
    expect(new Set(titles).size).toBe(1);
    expect(new Set(tags).size).toBe(1);
  });

  test("the Picktime clock shows 00:05 just after 00:04 leaves, as in the mock-up", async ({
    page,
  }) => {
    await page.goto("");
    const card = cards(page).nth(2);
    await expect(drawingIn(page, 2)).toHaveAttribute("data-play", "waiting");
    await card.getByRole("heading").hover();
    await expect(drawingIn(page, 2)).toHaveAttribute("data-play", "playing");

    const delays = await card
      .locator("[data-play] b")
      .evaluateAll((times) =>
        times.map((time) => [
          time.textContent,
          getComputedStyle(time).transitionDelay,
        ]),
      );

    expect(delays).toEqual([
      ["00:04", "0s, 0s"],
      ["00:05", "0.15s"],
    ]);
  });

  // The cards are narrowest just above 900 px, where three sit in a row.
  for (const width of [900, 930, 960]) {
    test(`at ${width} px, each JWT check name shows in full`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("");
      const visual = cards(page).nth(0).getByRole("img");

      const overflows = await visual.evaluate((box) => {
        // Chromium on Linux, as in CI, rounds each letter to a whole pixel, so the name can
        // be up to 12 px wider there than on Windows or macOS. CI's run is the one that
        // catches a font size with no room for it.
        const style = getComputedStyle(box);
        const inner =
          box.getBoundingClientRect().right -
          parseFloat(style.borderRightWidth) -
          parseFloat(style.paddingRight);
        return [...box.querySelectorAll("li")]
          .map((check) => {
            const range = document.createRange();
            range.selectNodeContents(check);
            return range.getBoundingClientRect().right - inner;
          })
          .filter((over) => over > 0.5);
      });

      expect(overflows).toEqual([]);
    });
  }

  test.describe("with reduced motion", () => {
    test.use({ reducedMotion: "reduce" });

    test("each drawing shows its finished state, and a hover does not play it", async ({
      page,
    }) => {
      await page.goto("");
      await cards(page).nth(0).getByRole("heading").hover();

      for (const index of [0, 1, 2]) {
        await expect(drawingIn(page, index)).toHaveAttribute(
          "data-play",
          "finished",
        );
      }
      await expect(
        cards(page).nth(0).getByText("Valid", { exact: true }),
      ).toBeVisible();
      await expect(cards(page).nth(2).getByText("Three booked")).toBeVisible();
    });
  });
});

test.describe("the project cards on a phone at 375 px", () => {
  test.use({
    viewport: { width: 375, height: 812 },
    hasTouch: true,
    reducedMotion: "no-preference",
  });

  test("a tap plays a drawing, and it keeps playing after the finger lifts", async ({
    page,
  }) => {
    await page.goto("");
    const card = page.locator("main article").nth(1);
    const drawing = card.locator("[data-play]");
    await expect(drawing).toHaveAttribute("data-play", "waiting");

    await card.getByRole("img").tap();

    await expect(drawing).toHaveAttribute("data-play", "playing");
  });

  test("a tap on a card's text plays its drawing, and a tap outside the card stops it", async ({
    page,
  }) => {
    await page.goto("");
    const card = page.locator("main article").nth(1);
    const drawing = card.locator("[data-play]");
    await expect(drawing).toHaveAttribute("data-play", "waiting");

    await card.getByRole("heading").tap();
    await expect(drawing).toHaveAttribute("data-play", "playing");

    await page.getByText("Three things I built").tap();
    await expect(drawing).toHaveAttribute("data-play", "waiting");
  });

  for (const width of [360, 375]) {
    test(`at ${width} px, each Picktime label stays on one line`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 812 });
      await page.goto("");
      const labels = page
        .locator("main article")
        .nth(2)
        .locator("[data-play] > div:first-child > span");

      // The text of each label, without the clock, and the lines it takes. "London time"
      // must also sit beside the clock, not under it, and each label inside the drawing.
      const labelLines = await labels.evaluateAll((spans) =>
        spans.map((span) => {
          const text = [...span.childNodes].filter(
            (node) => node.nodeType === Node.TEXT_NODE,
          );
          const range = document.createRange();
          range.setStartBefore(text[0]);
          range.setEndAfter(text[text.length - 1]);
          const lines = range.getClientRects().length;
          const clock = span.querySelector("span")?.getBoundingClientRect();
          const box = range.getBoundingClientRect();
          const besideClock = !clock || box.top < clock.bottom;
          // Inside the drawing's box, which clips what runs past its padding.
          const visual = span.closest("[role=img]")!;
          const inner =
            visual.getBoundingClientRect().right -
            parseFloat(getComputedStyle(visual).borderRightWidth) -
            parseFloat(getComputedStyle(visual).paddingRight);
          const inside = box.right <= inner + 0.5;
          return { text: range.toString(), lines, besideClock, inside };
        }),
      );

      expect(labelLines).toEqual([
        { text: "London time", lines: 1, besideClock: true, inside: true },
        { text: "Seven days ahead", lines: 1, besideClock: true, inside: true },
      ]);
    });
  }

  test("the cards sit one under another, with no sideways scroll", async ({
    page,
  }) => {
    await page.goto("");
    const lefts = await page
      .locator("main article")
      .evaluateAll((articles) =>
        articles.map((article) => article.getBoundingClientRect().left),
      );

    expect(new Set(lefts).size).toBe(1);
    const scrollsSideways = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    );
    expect(scrollsSideways).toBe(false);
  });
});

test.describe("the Claude teaser", () => {
  test.use({
    viewport: { width: 1280, height: 900 },
    reducedMotion: "no-preference",
  });

  test("the line draws and the commits tick when they come on screen", async ({
    page,
  }) => {
    await page.goto("");
    const teaser = page.locator("main section:has(aside)");
    const steps = teaser.locator("ol:has(button)");
    const commits = teaser.locator("aside ol");
    await expect(steps).toHaveAttribute("data-play", "waiting");
    await expect(commits).toHaveAttribute("data-play", "waiting");

    await teaser.scrollIntoViewIfNeeded();

    await expect(steps).toHaveAttribute("data-play", "playing");
    await expect(commits).toHaveAttribute("data-play", "playing");
  });
});

test.describe("the testimonials", () => {
  const kieran = testimonials.find(({ name }) => name === "Kieran Wrenn")!;

  // Spec section 4.1, defect 10.
  test("are in the page as it loads, and nothing loads for them later", async ({
    page,
  }) => {
    const requests: string[] = [];
    page.on("request", (request) => requests.push(request.url()));

    const response = await page.goto("");
    await page.waitForLoadState("networkidle");

    expect(requests.filter((url) => /testimonial/i.test(url))).toEqual([]);
    // The HTML as the server sends it, before any script runs. React writes & and ' as
    // character references.
    const html = (await response!.text())
      .replaceAll("&amp;", "&")
      .replaceAll("&#x27;", "'");
    for (const testimonial of testimonials) {
      expect(html).toContain(testimonial.name);
      expect(html).toContain(testimonial.pullQuote);
    }
  });

  // Spec section 6.7: the text stays when JavaScript fails.
  test("without JavaScript, every colleague shows, and each full text opens", async ({
    browser,
    baseURL,
  }) => {
    const noScript = await browser.newContext({
      baseURL,
      javaScriptEnabled: false,
    });
    const page = await noScript.newPage();
    await page.goto("");

    const voices = page.getByRole("region", { name: "Testimonials" });
    for (const testimonial of testimonials) {
      await expect(
        voices.locator("blockquote").getByText(testimonial.pullQuote),
      ).toBeVisible();
    }

    await voices.getByText("Read Kieran’s full testimonial").click();
    await expect(voices.getByText(kieran.paragraphs[0])).toBeVisible();

    await noScript.close();
  });

  // Spec section 6.7: very long testimonial text on a phone.
  test("the longest testimonial fits a phone, with no sideways scroll", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("");
    const voices = page.getByRole("region", { name: "Testimonials" });

    await voices.getByRole("button", { name: "Kieran Wrenn" }).click();
    await voices.getByText("Read Kieran’s full testimonial").click();

    const lastParagraph = voices.getByText(kieran.paragraphs.at(-1)!, {
      exact: true,
    });
    await expect(lastParagraph).toBeVisible();
    const scrollsSideways = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    );
    expect(scrollsSideways).toBe(false);
  });
});
