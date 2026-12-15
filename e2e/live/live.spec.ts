// Test 22, after the release: the live site matches the build (plan section 7.2; spec
// sections 6.1.7 and 6.1.8, item 5). Run it with `npm run e2e:live`, once the deploy has
// finished and at least 10 minutes have passed: GitHub Pages sends `max-age=600`, so a
// copy of the old page can be served until then.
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

    // A deploy without the images still has the right tags, so ask for the image itself.
    const image = await page.request.get(`${siteAddress}${text.preview.image}`);
    expect(image.status(), text.preview.image).toBe(200);
  });
}

// GitHub Pages must serve the site's own 404.html, at a removed page's address too (plan
// section 9, risk 2). Its scripts and styles load from /portfolio/, whatever the address.
for (const address of ["cv", "no-such-page"]) {
  test(`the unknown address ${siteAddress}${address} shows Page not found with a link home`, async ({
    page,
  }) => {
    const response = await page.goto(address);

    expect(response?.status()).toBe(404);
    await expect(page).toHaveTitle(pages.notFound.title);
    await page.getByRole("link", { name: "Go to the home page" }).click();
    await expect(page).toHaveURL(/\/portfolio\/$/);
    await expect(page).toHaveTitle(pages.home.title);
  });
}

test(`the old live address ${siteAddress}#/projects opens the Projects page`, async ({
  page,
}) => {
  await page.goto("#/projects");

  await expect(page).toHaveURL(`${siteAddress}projects/`);
  await expect(page).toHaveTitle(pages.projects.title);
});
