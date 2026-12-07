// The Experience page's career timeline and the Logistics UK years (T13; spec sections
// 6.1.3 and 6.5, item 6; plan section 3.5).
import { expect, test, type Page } from "@playwright/test";
import { logisticsYears } from "../src/content/experience.ts";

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
