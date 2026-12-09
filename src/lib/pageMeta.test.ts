import { describe, expect, it } from "vitest";
import { profile } from "@/content/profile";
import { pages } from "@/content/site";
import { pageMeta } from "@/lib/pageMeta";

describe("pageMeta", () => {
  it("gives a page with a preview its Open Graph tags, with full addresses", () => {
    const tags = pageMeta(pages.experience);

    expect(tags).toEqual([
      { title: pages.experience.title },
      { name: "description", content: pages.experience.description },
      { property: "og:type", content: "website" },
      { property: "og:title", content: pages.experience.title },
      { property: "og:description", content: pages.experience.description },
      {
        property: "og:url",
        content: "https://ollierumbol.github.io/portfolio/experience/",
      },
      {
        property: "og:image",
        content: "https://ollierumbol.github.io/portfolio/og/experience.png",
      },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Oliver Bourne: Experience" },
      { name: "twitter:card", content: "summary_large_image" },
    ]);
  });

  // The home image shows the job title. If the job title changes, the image must be made
  // again with scripts/og-images.mjs, so this test names it.
  it("gives the home image the job title, so it changes with the job title", () => {
    expect(pages.home.preview.heading).toBe(profile.jobTitle);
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
