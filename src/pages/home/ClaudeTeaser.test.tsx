import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { createRoutesStub, MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { claudeTeaser } from "@/content/claude";
import { ClaudeTeaser } from "@/pages/home/ClaudeTeaser";
import {
  fakeIntersectionObserver,
  fakeMatchMedia,
  removeBrowserFakes,
} from "@/test/browserFakes";

function Teaser() {
  return <ClaudeTeaser teaser={claudeTeaser} />;
}

async function renderTeaser() {
  const Stub = createRoutesStub([{ path: "/", Component: Teaser }]);
  render(<Stub />);
  await screen.findByRole("heading", { name: claudeTeaser.heading });
}

// The box under the steps, which says what the chosen step decides.
function stepNote() {
  return screen.getByText(
    (_, element) => element?.getAttribute("aria-live") === "polite",
  );
}

describe("ClaudeTeaser", () => {
  beforeEach(() => {
    fakeMatchMedia(false);
    fakeIntersectionObserver(1);
  });

  afterEach(() => {
    removeBrowserFakes();
  });

  // A reader without JavaScript cannot choose a step, so every note is in the HTML
  // (spec section 6.7, plan section 3.5).
  it("lists every step's note in the pre-rendered HTML", () => {
    const html = renderToString(
      <MemoryRouter>
        <Teaser />
      </MemoryRouter>,
    );

    for (const step of claudeTeaser.steps) {
      expect(html).toContain(step.note);
    }
    expect(html).not.toContain(claudeTeaser.prompt);
  });

  it("asks the reader to choose a step once the script runs", async () => {
    await renderTeaser();

    expect(stepNote()).toHaveTextContent(claudeTeaser.prompt);
  });

  it("shows what a step decides when the reader points at it, focuses it or taps it", async () => {
    const user = userEvent.setup();
    await renderTeaser();

    await user.hover(screen.getByRole("button", { name: "Plan" }));
    expect(stepNote()).toHaveTextContent(
      "Plan. How we build it, and why that way.",
    );

    await user.tab();
    expect(stepNote()).toHaveTextContent(
      "Specification. What we are building, and why. Agreed before any design.",
    );

    await user.click(screen.getByRole("button", { name: "Retrospective" }));
    expect(stepNote()).toHaveTextContent(
      "Retrospective. What went wrong changes the setup for the next project.",
    );
  });

  it("links to the Claude page", async () => {
    await renderTeaser();

    expect(
      screen.getByRole("link", { name: "Read the decisions and the reasons" }),
    ).toHaveAttribute("href", "/claude/");
  });

  it("shows the real pull request with its three commits", async () => {
    await renderTeaser();

    const pullRequest = screen.getByRole("complementary", {
      name: "A real pull request from the Draughts Game function",
    });
    expect(pullRequest).toHaveTextContent(
      "T16: Add ComputerPlayer and the search settings",
    );
    expect(pullRequest.querySelectorAll("ol li")).toHaveLength(3);
  });
});
