// The pre-rendered pages, served with GitHub Pages' rules: plan section 7.2, tests 1, 5
// and 25, and plan section 9, risk 2.
import { expect, test } from "@playwright/test";
import { profile } from "../src/content/profile.ts";
import { pages, siteAddress } from "../src/content/site.ts";
import { everyAddress, sitePages, themes } from "./everyPage.ts";

// Test 1, the preview images. The theme does not change a file, so these run once in each
// browser. The image address is the live site's. The same file is in the built site here.
test.describe("each page has its own preview image (test 1)", () => {
  for (const { address, text } of sitePages) {
    test(`/portfolio/${address} has its own 1200 by 630 PNG preview image`, async ({
      request,
    }) => {
      const response = await request.get(text.preview.image);

      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toBe("image/png");
      // A PNG's width and height are in its first chunk, at bytes 16 and 20.
      const png = await response.body();
      expect(png.readUInt32BE(16)).toBe(1200);
      expect(png.readUInt32BE(20)).toBe(630);
    });
  }
});

// Test 27: these run in both themes, in Chromium, Firefox and WebKit (plan section 7.2).
for (const theme of themes) {
  test.describe(`in ${theme}`, () => {
    test.use({ colorScheme: theme });

    // Test 1 (spec section 6.1.7, item 1, and section 6.6, "search and sharing").
    test.describe("each page is its own HTML file (test 1)", () => {
      for (const { address, heading, text } of sitePages) {
        test(`/portfolio/${address} has its own title and description`, async ({
          page,
        }) => {
          const response = await page.goto(address);

          expect(response?.status()).toBe(200);
          await expect(page).toHaveTitle(text.title);
          await expect(
            page.locator('head meta[name="description"]'),
          ).toHaveAttribute("content", text.description);
          await expect(
            page.getByRole("heading", { level: 1, name: heading }),
          ).toBeVisible();
        });
      }

      // Link-preview crawlers do not run scripts (spec section 6.6), so the title, the
      // description and the preview must be in the HTML the server sends. That proves the
      // page was built ahead of time.
      test.describe("with scripts turned off", () => {
        test.use({ javaScriptEnabled: false });

        for (const { address, text } of sitePages) {
          test(`/portfolio/${address} has its title, description and preview in the HTML`, async ({
            page,
          }) => {
            await page.goto(address);

            await expect(page).toHaveTitle(text.title);
            await expect(
              page.locator('head meta[name="description"]'),
            ).toHaveAttribute("content", text.description);
            const preview = (property: string) =>
              page.locator(`head meta[property="${property}"]`);
            await expect(preview("og:title")).toHaveAttribute(
              "content",
              text.title,
            );
            await expect(preview("og:description")).toHaveAttribute(
              "content",
              text.description,
            );
            await expect(preview("og:type")).toHaveAttribute(
              "content",
              "website",
            );
            await expect(preview("og:url")).toHaveAttribute(
              "content",
              `${siteAddress}${address}`,
            );
            await expect(preview("og:image")).toHaveAttribute(
              "content",
              `${siteAddress}${text.preview.image}`,
            );
            await expect(preview("og:image:width")).toHaveAttribute(
              "content",
              "1200",
            );
            await expect(preview("og:image:height")).toHaveAttribute(
              "content",
              "630",
            );
            await expect(preview("og:image:alt")).toHaveAttribute(
              "content",
              `${profile.name}: ${text.preview.heading}`,
            );
            await expect(
              page.locator('head meta[name="twitter:card"]'),
            ).toHaveAttribute("content", "summary_large_image");
          });
        }
      });

      test("no two pages share a title, a description or a preview image", () => {
        const titles = sitePages.map((page) => page.text.title);
        const descriptions = sitePages.map((page) => page.text.description);
        const images = sitePages.map((page) => page.text.preview.image);

        expect(new Set(titles).size).toBe(sitePages.length);
        expect(new Set(descriptions).size).toBe(sitePages.length);
        expect(new Set(images).size).toBe(sitePages.length);
      });

      test("an address without its trailing slash moves to the page", async ({
        page,
      }) => {
        const response = await page.goto("experience?from=link");

        expect(response?.status()).toBe(200);
        await expect(page).toHaveURL(/\/portfolio\/experience\/\?from=link$/);
      });
    });

    // Test 5 (spec section 6.1.7, item 4).
    test.describe("an unknown address (test 5)", () => {
      for (const address of ["no-such-page", "projects/no-such-project/"]) {
        test(`/portfolio/${address} shows Page not found with a link home`, async ({
          page,
        }) => {
          const response = await page.goto(address);

          expect(response?.status()).toBe(404);
          await expect(page).toHaveTitle(pages.notFound.title);
          await expect(
            page.getByRole("heading", { level: 1, name: "Page not found" }),
          ).toBeVisible();

          await page.getByRole("link", { name: "Go to the home page" }).click();

          await expect(page).toHaveURL(/\/portfolio\/$/);
          await expect(page).toHaveTitle(pages.home.title);
        });
      }
    });

    // Test 25 (spec sections 6.1.1 and 6.1.7, item 2).
    test.describe("no Articles, Certification or CV (test 25)", () => {
      for (const address of ["articles/", "certification/", "cv/"]) {
        test(`/portfolio/${address} is not a page`, async ({ page }) => {
          const response = await page.goto(address);

          expect(response?.status()).toBe(404);
          await expect(
            page.getByRole("heading", { level: 1, name: "Page not found" }),
          ).toBeVisible();
        });
      }

      for (const { address } of sitePages) {
        test(`/portfolio/${address} has no Articles, Certification or CV content`, async ({
          page,
        }) => {
          await page.goto(address);

          await expect(page.locator("body")).not.toContainText(
            /\b(Articles?|Certifications?|CV)\b/,
          );
          await expect(page.locator('a[href$=".pdf"]')).toHaveCount(0);
          for (const link of await page.locator("a[href]").all()) {
            const href = (await link.getAttribute("href")) ?? "";
            const path = new URL(href, page.url()).pathname;
            expect(path).not.toMatch(/\/(articles|certification|cv)(\/|$)/i);
          }
        });
      }
    });

    // Plan section 9, risk 2: every file loads under /portfolio/, with no console error.
    test.describe("files and console", () => {
      for (const address of everyAddress) {
        test(`/portfolio/${address} loads every file under /portfolio/ with no error`, async ({
          page,
          baseURL,
        }) => {
          const errors: string[] = [];
          // WebKit reports the page's status before page.url() changes, so compare with the
          // address asked for.
          const pageURL = new URL(address, String(baseURL)).href;
          page.on("console", (message) => {
            if (message.type() !== "error") return;
            // An unknown address returns status 404 on purpose (test 5). The browser reports
            // that status for the page itself. A file that fails is still an error.
            const aboutThePage = message.location().url === pageURL;
            if (aboutThePage && message.text().includes("status of 404"))
              return;
            errors.push(message.text());
          });
          page.on("pageerror", (error) => errors.push(error.message));

          const files: { url: string; status: number }[] = [];
          page.on("response", (response) => {
            if (response.request().resourceType() !== "document") {
              files.push({ url: response.url(), status: response.status() });
            }
          });

          await page.goto(address);
          await page.waitForLoadState("networkidle");

          // The scripts that hydrate the page, at the least.
          expect(files.length).toBeGreaterThan(0);
          expect(baseURL, "use.baseURL in playwright.config.ts").toBeTruthy();
          for (const file of files) {
            expect(file.url.startsWith(String(baseURL)), file.url).toBe(true);
            expect(file.status, file.url).toBe(200);
          }
          expect(errors).toEqual([]);
        });
      }
    });

    // The favicon: the OB mark as an SVG, with a PNG for browsers without SVG icons
    // (T7, chosen by the owner on 2026-11-30).
    test("every page links the SVG favicon and its PNG fallback", async ({
      page,
      request,
    }) => {
      for (const address of everyAddress) {
        await page.goto(address);

        for (const type of ["image/svg+xml", "image/png"]) {
          const icon = page.locator(`head link[rel="icon"][type="${type}"]`);
          await expect(icon, `${address} ${type}`).toHaveCount(1);
          const href = await icon.getAttribute("href");
          const response = await request.get(
            new URL(href ?? "", page.url()).href,
          );
          expect(response.status(), String(href)).toBe(200);
          expect(response.headers()["content-type"]).toContain(type);
        }
      }
    });
  });
}
