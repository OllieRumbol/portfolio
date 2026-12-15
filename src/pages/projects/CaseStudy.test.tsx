import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { caseStudies } from "@/content/projects";
import { CaseStudy } from "@/pages/projects/CaseStudy";
import {
  fakeIntersectionObserver,
  fakeMatchMedia,
  removeBrowserFakes,
} from "@/test/browserFakes";
import type { CaseStudy as CaseStudyContent } from "@/types/content";

const [jwt, draughts] = caseStudies;

// jsdom has neither matchMedia nor IntersectionObserver. By default the drawing is on
// screen and can play.
beforeEach(() => {
  fakeMatchMedia(false);
  fakeIntersectionObserver(1);
});

afterEach(() => {
  removeBrowserFakes();
});

describe("CaseStudy", () => {
  // Spec section 6.1.5, item 2.
  it("shows the four parts in order: problem, how it's built, result, and the technology", () => {
    render(<CaseStudy study={jwt} />);

    expect(
      screen.getByRole("heading", { level: 2, name: jwt.name }),
    ).toBeInTheDocument();
    expect(
      screen
        .getAllByRole("heading", { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual(["Problem", "How it’s built", "Result", "Built with"]);
  });

  it("is a section named by its heading, with the id the other pages link to", () => {
    render(<CaseStudy study={draughts} />);

    const section = screen.getByRole("region", { name: draughts.name });

    expect(section).toHaveAttribute("id", "draughts");
  });

  it("shows code in the problem in the monospace font", () => {
    render(<CaseStudy study={jwt} />);

    const code = screen.getByText("TokenValidationParameters");

    expect(code.tagName).toBe("CODE");
  });

  it("shows each result with what was counted, and when", () => {
    render(<CaseStudy study={draughts} />);

    for (const stat of draughts.results) {
      expect(screen.getByText(stat.value)).toBeInTheDocument();
      expect(screen.getByText(stat.label)).toBeInTheDocument();
    }
    expect(screen.getByText(draughts.countedOn)).toBeInTheDocument();
  });

  it("shows the technology and the links, which open in a new tab", () => {
    render(<CaseStudy study={jwt} />);

    for (const name of jwt.technology) {
      expect(screen.getAllByText(name).length).toBeGreaterThan(0);
    }
    for (const link of jwt.links) {
      const shown = screen.getByRole("link", { name: link.label });
      expect(shown).toHaveAttribute("href", link.href);
      expect(shown).toHaveAttribute("target", "_blank");
      expect(shown).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it("says the Draughts Game was built for the grandad, with a link to the About page", () => {
    render(<CaseStudy study={draughts} />);

    expect(screen.getByText(/in memory of my grandad/)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: draughts.note?.link.label }),
    ).toHaveAttribute(
      "href",
      "https://ollierumbol.github.io/draughtsgame/#/about",
    );
  });

  it("labels the drawing and gives it a caption", () => {
    render(<CaseStudy study={draughts} />);

    const figure = screen.getByRole("figure");

    expect(
      within(figure).getByRole("img", { name: draughts.drawing?.label }),
    ).toBeInTheDocument();
    expect(
      within(figure).getByText(draughts.drawing?.caption ?? ""),
    ).toBeInTheDocument();
  });

  it("has no Replay button when the drawing cannot play", () => {
    fakeMatchMedia(true);
    fakeIntersectionObserver(1);

    render(<CaseStudy study={jwt} />);

    expect(screen.queryByRole("button")).toBeNull();
  });

  it("plays the drawing when the reader chooses Replay", async () => {
    const user = userEvent.setup();
    // Only a little of it is on screen, so it waits.
    fakeIntersectionObserver(0.1);
    render(<CaseStudy study={jwt} />);
    const drawing = screen.getByRole("img", { name: jwt.drawing?.label });
    expect(drawing.firstElementChild).toHaveAttribute("data-play", "waiting");

    await user.click(
      screen.getByRole("button", { name: "Replay the JWT Validator drawing" }),
    );

    expect(drawing.firstElementChild).toHaveAttribute("data-play", "playing");
  });

  it("shows no results row until the results are written", () => {
    const unreleased: CaseStudyContent = {
      ...jwt,
      results: [],
      countedOn: "[PLACEHOLDER: the result, written at the release]",
    };

    const { container } = render(<CaseStudy study={unreleased} />);

    expect(screen.getByText(unreleased.countedOn)).toBeInTheDocument();
    expect(container.querySelector("[class*='stats']")).toBeNull();
  });

  // Spec section 6.1.5, item 5: a project is added with content only.
  it("shows a case study added with content only, even one with no drawing", () => {
    const added: CaseStudyContent = {
      id: "made-up",
      name: "Made-up Project",
      kicker: "A test",
      summary: "A made-up project.",
      problem: "A made-up problem for this test.",
      parts: [
        { title: "First part", text: "It asks.", tags: [] },
        { title: "Second part", text: "It answers.", tags: [] },
      ],
      lanes: { request: "the question", response: "the answer" },
      results: [{ value: "1", label: "made-up result" }],
      countedOn: "Counted on 8 December 2026.",
      technology: ["TypeScript"],
      links: [{ label: "Code on GitHub", href: "https://example.com/code" }],
    };

    render(<CaseStudy study={added} />);

    expect(
      screen.getByRole("region", { name: "Made-up Project" }),
    ).toHaveAttribute("id", "made-up");
    expect(screen.queryByRole("figure")).toBeNull();
    expect(screen.getByText("made-up result")).toBeInTheDocument();
  });
});
