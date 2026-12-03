import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { projectCards, projectsInvite } from "@/content/projects";
import { ProjectCards } from "@/pages/home/ProjectCards";
import {
  fakeIntersectionObserver,
  fakeMatchMedia,
  removeBrowserFakes,
} from "@/test/browserFakes";

describe("ProjectCards", () => {
  beforeEach(() => {
    fakeMatchMedia(false);
    fakeIntersectionObserver(1);
  });

  afterEach(() => {
    removeBrowserFakes();
  });

  it("shows the invite and one card for each project, in order", () => {
    render(<ProjectCards invite={projectsInvite} cards={projectCards} />);

    expect(screen.getByText(projectsInvite)).toBeInTheDocument();
    expect(
      screen
        .getAllByRole("heading", { level: 2 })
        .map((name) => name.textContent),
    ).toEqual(["JWT Validator", "Draughts Game", "Picktime Automation"]);
  });

  it("draws each project, with no photo (spec section 6.5, item 4)", () => {
    const { container } = render(
      <ProjectCards invite={projectsInvite} cards={projectCards} />,
    );

    expect(container.querySelector("img, picture")).toBeNull();
  });

  it("gives each drawing a label and its tags", () => {
    render(<ProjectCards invite={projectsInvite} cards={projectCards} />);

    const cards = screen.getAllByRole("article");
    projectCards.forEach((card, index) => {
      const shown = within(cards[index]);
      expect(
        shown.getByRole("img", { name: card.drawingLabel }),
      ).toBeInTheDocument();
      for (const tag of card.tags) {
        expect(shown.getByText(tag)).toBeInTheDocument();
      }
    });
  });

  it("plays a drawing when the reader tabs to it, and stops it when they tab away", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ProjectCards invite={projectsInvite} cards={projectCards} />,
    );
    const drawings = container.querySelectorAll("[data-play]");
    expect(drawings[0]).toHaveAttribute("data-play", "waiting");

    await user.tab();
    expect(drawings[0]).toHaveAttribute("data-play", "playing");
    expect(drawings[1]).toHaveAttribute("data-play", "waiting");

    await user.tab();
    expect(drawings[0]).toHaveAttribute("data-play", "waiting");
    expect(drawings[1]).toHaveAttribute("data-play", "playing");
  });

  it("plays a drawing when the pointer moves over its card", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ProjectCards invite={projectsInvite} cards={projectCards} />,
    );

    await user.hover(screen.getByRole("heading", { name: "Draughts Game" }));

    expect(container.querySelectorAll("[data-play]")[1]).toHaveAttribute(
      "data-play",
      "playing",
    );
  });
});
