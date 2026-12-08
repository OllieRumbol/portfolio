import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ExpressionTree } from "@/components/drawings/ExpressionTree";

describe("ExpressionTree", () => {
  it("draws (3 + 4) × 2 with its numbers and operators", () => {
    render(<ExpressionTree state="waiting" />);

    expect(screen.getByText("(3 + 4) × 2")).toBeInTheDocument();
    for (const text of ["3", "4", "2", "+", "×"]) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
  });

  // The TreeCalculator README: the tree is solved from the bottom up.
  it("solves 3 + 4 first, then 7 × 2", () => {
    render(<ExpressionTree state="finished" />);

    const first = screen.getByText("7").closest("g");
    const second = screen.getByText("14").closest("g");

    expect(first).toHaveTextContent("+");
    expect(first?.getAttribute("class")).toMatch(/first/);
    expect(second).toHaveTextContent("×");
    expect(second?.getAttribute("class")).toMatch(/second/);
  });

  it("puts its state in data-play", () => {
    const { container } = render(<ExpressionTree state="playing" />);

    expect(container.firstElementChild).toHaveAttribute("data-play", "playing");
  });
});
