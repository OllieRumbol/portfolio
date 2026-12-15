import { describe, expect, it } from "vitest";
import { notFoundPage, pageLinks } from "@/content/site";

describe("the not-found page content", () => {
  // Spec section 6.1.7, item 4: the page leads the reader on to the pages in the top bar.
  it("links to every page in the top bar, in the same order", () => {
    const links = notFoundPage.pages.map(({ label, href }) => ({
      label,
      href,
    }));

    expect(links).toEqual(pageLinks);
  });
});
