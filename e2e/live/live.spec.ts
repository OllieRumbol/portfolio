// Test 22, after the release: the live site matches the build (plan section 7.2; spec
// sections 6.1.7 and 6.1.8, item 5). Run it with `npm run e2e:live`.
import { expect, test } from "@playwright/test";
import { profile } from "../../src/content/profile.ts";
import { pages, siteAddress } from "../../src/content/site.ts";
import { sitePages } from "../everyPage.ts";

for (const { address, text } of sitePages) {
  test(`${siteAddress}${address} returns 200 with its own preview tags`, async ({
    page,
  }) => {
    const response = await page.goto(address);

    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(text.title);
    const preview = (property: string) =>
      page.locator(`head meta[property="${property}"]`);
    await expect(preview("og:url")).toHaveAttribute(
      "content",
      `${siteAddress}${address}`,
    );
    await expect(preview("og:image")).toHaveAttribute(
      "content",
      `${siteAddress}${text.preview.image}`,
    );
    await expect(preview("og:image:alt")).toHaveAttribute(
      "content",
      `${profile.name}: ${text.preview.heading}`,
    );
  });
}

test(`the old live address ${siteAddress}#/projects opens the Projects page`, async ({
  page,
}) => {
  await page.goto("#/projects");

  await expect(page).toHaveURL(`${siteAddress}projects/`);
  await expect(page).toHaveTitle(pages.projects.title);
});
