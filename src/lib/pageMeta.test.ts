import { describe, expect, it } from "vitest";
import { pages } from "@/content/site";
import { pageMeta } from "@/lib/pageMeta";

describe("pageMeta", () => {
  it("gives a page with a preview its Open Graph tags, with full addresses", () => {
    const tags = pageMeta(pages.experience);

    expect(tags).toEqual([
      { title: pages.experience.title },
      { name: "description", content: pages.experience.description },
      { property: "og:title", content: pages.experience.title },
      { property: "og:description", content: pages.experience.description },
      {
        property: "og:image",
        content: "https://ollierumbol.github.io/portfolio/og/experience.png",
      },
      {
        property: "og:url",
        content: "https://ollierumbol.github.io/portfolio/experience/",
      },
    ]);
  });

  it("gives the home page the site address", () => {
    const url = pageMeta(pages.home).find(
      (tag) => "property" in tag && tag.property === "og:url",
    );

    expect(url).toEqual({
      property: "og:url",
      content: "https://ollierumbol.github.io/portfolio/",
    });
  });

  it("gives a page with no preview only its title and description", () => {
    expect(pageMeta(pages.notFound)).toEqual([
      { title: pages.notFound.title },
      { name: "description", content: pages.notFound.description },
    ]);
  });
});
