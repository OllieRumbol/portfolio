// The Experience page's career timeline and the Logistics UK years (T13; spec sections
// 6.1.3 and 6.5, item 6; plan section 3.5), and the PageSuite steps, the skill map and the
// education section (T14; spec sections 6.1.3a, 6.1.4 and 6.1.9).
import { expect, test, type Page } from "@playwright/test";
import { degree } from "../src/content/education.ts";
import { logisticsYears, pageSuiteRoles } from "../src/content/experience.ts";
import { placeLinks } from "../src/content/skills.ts";

const address = "experience/";
const yearNames = logisticsYears.map((year) =>
  year.year === "earlier" ? "Earlier" : year.year,
);

// The year panels the reader can see, by their labels.
async function shownYears(page: Page) {
  const panels = page.locator("#logistics h4");
  const shown: string[] = [];
  for (const label of await panels.all()) {
    const panel = label.locator("xpath=..");
    if (await panel.isVisible()) shown.push((await label.textContent()) ?? "");
  }
  return shown;
}

// html's scroll-padding-top in src/styles/base.css keeps a section clear of the sticky top
// bar. A section adds no offset of its own: the mock-up's 72 px came on top of it.
const scrollPadding = 80;

// How far a section's top is from the top of the screen, in whole pixels.
async function sectionTop(page: Page, id: string) {
  return page
    .locator(`#${id}`)
    .evaluate((section) => Math.round(section.getBoundingClientRect().top));
}

test.describe("the Logistics UK years", () => {
  test("without JavaScript, every year shows under its label, with no tabs", async ({
    browser,
    baseURL,
  }) => {
    const noScript = await browser.newContext({
      baseURL,
      javaScriptEnabled: false,
    });
    const page = await noScript.newPage();
    await page.goto(address);

    await expect(page.getByRole("tab")).toHaveCount(0);
    for (const name of yearNames) {
      await expect(
        page.getByRole("heading", { name, exact: true }),
      ).toBeVisible();
    }
    for (const year of logisticsYears) {
      for (const project of year.projects) {
        await expect(
          page
            .locator("#logistics li")
            .getByText(project.name, { exact: true }),
        ).toBeVisible();
      }
    }

    await noScript.close();
  });

  test("the tabs show one year at a time, by click or arrow key", async ({
    page,
  }) => {
    await page.goto(address);
    const tabs = page.getByRole("tablist", { name: "Choose a year" });
    await expect(tabs).toBeVisible();
    expect(await shownYears(page)).toEqual(["2026"]);
    await expect(
      page.getByRole("tabpanel").getByText("PCN microservice").first(),
    ).toBeVisible();

    await tabs.getByRole("tab", { name: "2024" }).click();
    await expect(
      page.getByRole("tabpanel").getByText("Unknown driver alert"),
    ).toBeVisible();

    await page.keyboard.press("ArrowRight");
    const earlier = tabs.getByRole("tab", { name: "Earlier" });
    await expect(earlier).toBeFocused();
    // The arrow keys reach this tab, not Tab, so test 11 does not check its focus ring.
    await expect(earlier).toHaveCSS("outline-style", "solid");
    await expect(earlier).toHaveCSS("outline-width", "2px");
    await expect(
      page.getByRole("tabpanel").getByText("A new marketing site for Vision"),
    ).toBeVisible();
  });

  test("print shows every year under its label, without the tabs", async ({
    page,
  }) => {
    await page.goto(address);
    const tabs = page.getByRole("tablist", { name: "Choose a year" });
    await expect(tabs).toBeVisible();

    await page.emulateMedia({ media: "print" });

    await expect(tabs).toBeHidden();
    expect(await shownYears(page)).toEqual(yearNames);
    for (const name of yearNames) {
      await expect(
        page.getByRole("heading", { name, exact: true }),
      ).toBeVisible();
    }
  });
});

// Test 23 in the browser: the HTML carries the build month, and the page moves "Now" to
// the reader's month once its script runs.
test("the career timeline moves to the reader's date after the script runs (test 23)", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(2030, 6, 15));
  const response = await page.goto(address);
  const html = (await response?.text()) ?? "";
  const timeline = page.getByRole("region", {
    name: "Career, drawn to scale",
  });

  expect(html).not.toContain(">2029<");
  await expect(timeline.getByText("2029", { exact: true })).toBeAttached();
  await expect(timeline.getByText("Now", { exact: true })).toBeAttached();
});

// The PageSuite roles the reader can see, by their headings.
async function shownRoles(page: Page) {
  const shown: string[] = [];
  for (const heading of await page.locator("#pagesuite h4").all()) {
    if (await heading.isVisible())
      shown.push((await heading.textContent()) ?? "");
  }
  return shown;
}

const roleTitles = pageSuiteRoles.map((role) => role.title);

test.describe("the PageSuite steps", () => {
  test("without JavaScript, every role shows with its dates, with no steps", async ({
    browser,
    baseURL,
  }) => {
    const noScript = await browser.newContext({
      baseURL,
      javaScriptEnabled: false,
    });
    const page = await noScript.newPage();
    await page.goto(address);

    await expect(
      page.locator("#pagesuite").getByRole("heading", { name: "The roles" }),
    ).toBeVisible();
    await expect(page.locator("#pagesuite button")).toHaveCount(0);
    expect(await shownRoles(page)).toEqual(roleTitles);
    await expect(
      page.locator("#pagesuite").getByText("June 2020 – May 2021"),
    ).toBeVisible();

    await noScript.close();
  });

  test("the steps show one role at a time, with its dates", async ({
    page,
  }) => {
    await page.goto(address);
    const steps = page
      .locator("#pagesuite")
      .getByRole("group", { name: "Roles at PageSuite, drawn to scale" });
    await expect(steps).toBeVisible();
    await expect(
      page.getByText("Choose a step to read that role"),
    ).toBeVisible();
    expect(await shownRoles(page)).toEqual(["Backend Team Lead"]);

    await steps.getByRole("button", { name: "Developer", exact: true }).click();

    expect(await shownRoles(page)).toEqual(["Backend Developer"]);
    await expect(
      page.locator("#pagesuite").getByText("June 2021 – December 2021"),
    ).toBeVisible();
  });

  // On a phone the narrowest step grows to fit its label, so no label wraps (plan
  // section 3.6), and the steps still fit the box.
  test("at 375 px each step's label is on one line, inside its step, and the steps fit", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(address);
    const steps = page.locator("#pagesuite").getByRole("group");
    await expect(steps).toBeVisible();

    const sizes = await steps.evaluate((group) => ({
      group: group.getBoundingClientRect().right,
      last: group.lastElementChild!.getBoundingClientRect().right,
      labels: [...group.querySelectorAll("b")].map((label) => ({
        text: label.textContent,
        height: label.getBoundingClientRect().height,
        lineHeight: parseFloat(getComputedStyle(label).lineHeight),
        // The text's own width against the step's: more means it spills out sideways.
        spill: label.scrollWidth - label.clientWidth,
      })),
    }));

    expect(sizes.last).toBeLessThanOrEqual(sizes.group + 0.5);
    for (const label of sizes.labels) {
      expect(label.height, label.text ?? "").toBeLessThanOrEqual(
        label.lineHeight + 0.5,
      );
      expect(label.spill, label.text ?? "").toBeLessThanOrEqual(0);
    }
  });
});

test.describe("the skill map", () => {
  test("choosing a skill lights its places, and a lit place opens that work", async ({
    page,
  }) => {
    await page.goto(address);
    const skills = page.locator("#skills");
    await skills.getByRole("button", { name: "Java", exact: true }).click();

    await expect(skills.getByRole("link")).toHaveCount(1);
    await skills.getByRole("button", { name: "Vue" }).click();
    await expect(skills.getByRole("link")).toHaveCount(2);

    await skills.getByRole("link", { name: "Dynamic Vue Modal" }).click();

    await expect(page).toHaveURL(/\/portfolio\/projects\/#earlier$/);
    await expect(page.locator("#earlier")).toBeInViewport();
  });

  // The places stay in view while the skills scroll past, then stop above the key, so
  // they never cover it.
  test("the places stop above the key line when the reader scrolls past the skills", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(address);
    const places = page.locator("#skills div:has(> [aria-live])");
    const key = page.locator("#skills p", { hasText: "Dashed" });
    await expect(places).toBeVisible();

    // The key 150 px from the top, just under the top bar, where a stuck panel would
    // cover it.
    await key.evaluate((line) => {
      line.scrollIntoView({ block: "start", behavior: "instant" });
      window.scrollBy({ top: -150, behavior: "instant" });
    });

    const placesBottom = await places.evaluate(
      (box) => box.getBoundingClientRect().bottom,
    );
    const keyTop = await key.evaluate(
      (line) => line.getBoundingClientRect().top,
    );
    expect(placesBottom).toBeLessThanOrEqual(keyTop);
  });

  // ".NET Framework (MVC and Web Forms)" ran past its card at 320 to 325 px, with one
  // column, and at 601 to 627 px, with two. A long name wraps instead.
  for (const width of [320, 612]) {
    test(`every skill stays inside its card at ${width} px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(address);
      const groups = page.locator("#skills h3").locator("..");
      await expect(groups.first()).toBeVisible();

      const outside = await groups.evaluateAll((cards) =>
        cards.flatMap((card) => {
          const edge = card.getBoundingClientRect().right;
          return [...card.querySelectorAll("button, span")]
            .filter((skill) => skill.getBoundingClientRect().right > edge)
            .map((skill) => skill.textContent);
        }),
      );
      expect(outside).toEqual([]);
    });
  }

  // Test 3 opens the links the first skill lights. These are the rest.
  test("every place links to a part of the site that exists", async ({
    page,
  }) => {
    for (const href of new Set(Object.values(placeLinks))) {
      const [path, id] = href.split("#");
      await page.goto(path ? path.slice(1) : address);
      await expect(page.locator(`#${id}`), href).toBeAttached();
    }
  });
});

// The home page's career strip links to each section. The pre-rendered page shows every
// year and role, so the browser scrolls there before they collapse to one.
test("a link to a section lands on that section once the page has loaded", async ({
  page,
}) => {
  await page.goto("");
  await page.goto(`${address}#axa`);
  await expect(page.locator("#pagesuite").getByRole("group")).toBeVisible();

  await expect(
    page.getByRole("heading", { level: 2, name: "AXA PPP" }),
  ).toBeInViewport();
  // useScrollToAddressedSection scrolls there again once the page hydrates, so wait for it:
  // a single read can come first and see the section above the screen.
  await expect.poll(() => sectionTop(page, "axa")).toBe(scrollPadding);
});

// Decoding this address throws. It did so as the page hydrated, and an error screen replaced
// the page.
test("an address that ends in a broken percent sign still shows the page", async ({
  page,
}) => {
  await page.goto(`${address}#100%`);

  // The steps show only after the script has run.
  await expect(page.locator("#pagesuite").getByRole("group")).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 1, name: "Experience" }),
  ).toBeVisible();
});

test("each block in the career timeline goes to its section, just under the top bar", async ({
  page,
}) => {
  await page.goto(address);
  const timeline = page.getByRole("region", { name: "Career, drawn to scale" });
  const anchors = await timeline
    .getByRole("link")
    .evaluateAll((links) =>
      links.map((link) => link.getAttribute("href")!.slice(1)),
    );
  expect(anchors.length).toBeGreaterThan(0);

  for (const anchor of anchors) {
    await timeline.locator(`a[href="#${anchor}"]`).click();

    await expect(page).toHaveURL(new RegExp(`#${anchor}$`));
    await expect.poll(() => sectionTop(page, anchor)).toBe(scrollPadding);
  }
});

// Paper cannot press a step or open a list, so every role and every year's modules print.
test("print shows every role and every year's modules, without the steps", async ({
  page,
}) => {
  await page.goto(address);
  const steps = page.locator("#pagesuite").getByRole("group");
  await expect(steps).toBeVisible();

  await page.emulateMedia({ media: "print" });

  await expect(steps).toBeHidden();
  await expect(page.getByText("Choose a step to read that role")).toBeHidden();
  await expect(
    page.locator("#pagesuite").getByRole("heading", { name: "The roles" }),
  ).toBeVisible();
  expect(await shownRoles(page)).toEqual(roleTitles);
  for (const grade of degree.grades) {
    for (const name of grade.modules) {
      await expect(
        page.locator("#education li").getByText(name, { exact: true }),
      ).toBeVisible();
    }
  }
});
