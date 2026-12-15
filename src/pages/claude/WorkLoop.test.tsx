import { render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { workLoop } from "@/content/claude";
import { WorkLoop } from "@/pages/claude/WorkLoop";
import {
  fakeIntersectionObserver,
  fakeMatchMedia,
  removeBrowserFakes,
  scrollTo,
} from "@/test/browserFakes";

beforeEach(() => {
  fakeMatchMedia(false);
});

afterEach(() => {
  removeBrowserFakes();
});

function loop() {
  return screen.getByRole("region", { name: workLoop.label });
}

describe("WorkLoop", () => {
  it("shows the setup and the six steps in order, each with what it decides", () => {
    fakeIntersectionObserver(1);
    render(<WorkLoop loop={workLoop} />);

    expect(within(loop()).getByText(workLoop.setup.text)).toBeInTheDocument();
    const steps = within(loop()).getAllByRole("listitem");
    expect(steps.map((step) => step.querySelector("b")?.textContent)).toEqual(
      workLoop.steps.map((step, index) => `${index + 1}${step.name}`),
    );
    for (const step of workLoop.steps) {
      expect(within(loop()).getByText(step.note)).toBeInTheDocument();
    }
  });

  it("names the three reviewers under the Review step", () => {
    fakeIntersectionObserver(1);
    render(<WorkLoop loop={workLoop} />);

    const review = within(loop())
      .getByText("Review")
      .closest("li") as HTMLElement;
    expect(within(review).getByText("task-reviewer")).toBeInTheDocument();
    expect(within(review).getByText("/code-review")).toBeInTheDocument();
    expect(within(review).getByText("design-reviewer")).toBeInTheDocument();
  });

  it("says how the loop closes, in words as well as the line", () => {
    fakeIntersectionObserver(1);
    render(<WorkLoop loop={workLoop} />);

    expect(within(loop()).getByText(workLoop.closing.lead)).toBeInTheDocument();
    expect(within(loop()).getByText(workLoop.closing.text)).toBeInTheDocument();
  });

  // The step numbers repeat the list's own order, so a screen reader hears them once.
  it("hides the step numbers from screen readers", () => {
    fakeIntersectionObserver(1);
    render(<WorkLoop loop={workLoop} />);

    expect(within(loop()).getByText("1")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  // Plan section 3.5: finished in the HTML, waiting off screen, playing on screen.
  it("is finished in the pre-rendered HTML", () => {
    const html = renderToString(<WorkLoop loop={workLoop} />);

    expect(html).toContain('data-play="finished"');
  });

  it("waits off screen, and plays once it comes on screen", () => {
    fakeIntersectionObserver(0);
    render(<WorkLoop loop={workLoop} />);
    expect(loop()).toHaveAttribute("data-play", "waiting");

    scrollTo(1);

    expect(loop()).toHaveAttribute("data-play", "playing");
  });
});
