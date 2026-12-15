import {
  getDefaultNormalizer,
  render,
  screen,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { earlierIntro, earlierProjects } from "@/content/projects";
import { EarlierProjects } from "@/pages/projects/EarlierProjects";
import {
  fakeIntersectionObserver,
  fakeMatchMedia,
  removeBrowserFakes,
} from "@/test/browserFakes";
import type { EarlierProject } from "@/types/content";

beforeEach(() => {
  fakeMatchMedia(false);
  fakeIntersectionObserver(1);
});

afterEach(() => {
  removeBrowserFakes();
});

describe("EarlierProjects", () => {
  it("is a section named Earlier projects, with the id the other pages link to", () => {
    render(<EarlierProjects intro={earlierIntro} projects={earlierProjects} />);

    const section = screen.getByRole("region", { name: "Earlier projects" });

    expect(section).toHaveAttribute("id", "earlier");
    expect(within(section).getByText(earlierIntro)).toBeInTheDocument();
  });

  // Spec section 6.1.5, item 2: each smaller entry is its drawing, name, text, technology
  // and links.
  it("shows each project with its drawing, text, tags and links", () => {
    render(<EarlierProjects intro={earlierIntro} projects={earlierProjects} />);

    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(earlierProjects.length);
    earlierProjects.forEach((project, index) => {
      const shown = within(cards[index]);
      expect(
        shown.getByRole("heading", { level: 3, name: project.name }),
      ).toBeInTheDocument();
      expect(
        shown.getByRole("img", { name: project.drawing?.label }),
      ).toBeInTheDocument();
      // Exactly as written: the text keeps its no-break spaces.
      expect(
        shown.getByText(project.text, {
          normalizer: getDefaultNormalizer({ collapseWhitespace: false }),
        }),
      ).toBeInTheDocument();
      for (const tag of project.tags) {
        expect(shown.getByText(tag)).toBeInTheDocument();
      }
      for (const link of project.links) {
        const anchor = shown.getByRole("link", { name: link.label });
        expect(anchor).toHaveAttribute("href", link.href);
        expect(anchor).toHaveAttribute("target", "_blank");
        expect(anchor).toHaveAttribute("rel", "noopener noreferrer");
      }
    });
  });

  it("plays a drawing when the pointer moves over its card", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <EarlierProjects intro={earlierIntro} projects={earlierProjects} />,
    );
    const drawings = container.querySelectorAll("[data-play]");
    expect(drawings[1]).toHaveAttribute("data-play", "waiting");

    await user.hover(
      screen.getByRole("heading", { name: "Dynamic Vue Modal" }),
    );

    expect(drawings[0]).toHaveAttribute("data-play", "waiting");
    expect(drawings[1]).toHaveAttribute("data-play", "playing");
  });

  // Spec section 6.1.5, item 5: a project is added with content only.
  it("shows a project added with content only, even one with no drawing", () => {
    const added: EarlierProject = {
      name: "Made-up Project",
      text: "A made-up project for this test.",
      tags: ["TypeScript"],
      links: [{ label: "Code on GitHub", href: "https://example.com/code" }],
    };

    render(
      <EarlierProjects
        intro={earlierIntro}
        projects={[...earlierProjects, added]}
      />,
    );

    const card = screen.getAllByRole("article")[earlierProjects.length];
    expect(
      within(card).getByRole("heading", { name: "Made-up Project" }),
    ).toBeInTheDocument();
    expect(within(card).queryByRole("img")).toBeNull();
    expect(
      within(card).getByRole("link", { name: "Code on GitHub" }),
    ).toHaveAttribute("href", "https://example.com/code");
  });
});
