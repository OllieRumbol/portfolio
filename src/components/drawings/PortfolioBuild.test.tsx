import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PortfolioBuild } from "@/components/drawings/PortfolioBuild";
import { portfolioDrawing } from "@/content/projects";

// The drawing is hidden from screen readers, and its figure has the label. So these
// queries include hidden elements.
describe("PortfolioBuild", () => {
  it("shows every stage in order, with its note", () => {
    render(<PortfolioBuild state="finished" />);

    const stages = screen.getAllByRole("listitem", { hidden: true });

    expect(stages).toHaveLength(portfolioDrawing.stages.length);
    portfolioDrawing.stages.forEach((stage, index) => {
      expect(stages[index].textContent).toBe(`${stage.name}${stage.note}`);
    });
  });

  it("ticks the stages before the current one, and marks the current one", () => {
    render(<PortfolioBuild state="finished" />);

    const stages = screen.getAllByRole("listitem", { hidden: true });
    const current = portfolioDrawing.stages.findIndex(
      (stage) => stage.name === portfolioDrawing.current,
    );

    stages.forEach((stage, index) => {
      expect(stage.querySelector("svg") !== null, stage.textContent).toBe(
        index < current,
      );
    });
    expect(stages[current].className).toMatch(/now/);
  });

  it("ticks the stages in turn when it plays", () => {
    render(<PortfolioBuild state="playing" />);

    const times = screen
      .getAllByRole("listitem", { hidden: true })
      .map((stage) => stage.style.getPropertyValue("--at"));

    expect(times).toEqual(["0.2s", "0.4s", "0.6s", "0.8s", "1.0s"]);
  });

  it("puts its state in data-play", () => {
    const { container } = render(<PortfolioBuild state="waiting" />);

    expect(container.firstElementChild).toHaveAttribute("data-play", "waiting");
  });
});
