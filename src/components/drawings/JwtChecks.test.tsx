import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { JwtChecks } from "@/components/drawings/JwtChecks";
import { jwtDrawing } from "@/content/projects";

describe("JwtChecks", () => {
  it("shows the token, the four checks by name and the result", () => {
    const { container } = render(<JwtChecks state="finished" />);

    expect(container.textContent).toContain(jwtDrawing.token.signature);
    expect(
      screen
        .getAllByRole("listitem", { hidden: true })
        .map((check) => check.textContent),
    ).toEqual([...jwtDrawing.checks]);
    expect(screen.getByText(jwtDrawing.result)).toBeInTheDocument();
  });

  it("puts its state in data-play, for the styles", () => {
    const { container } = render(<JwtChecks state="waiting" />);

    expect(container.firstElementChild).toHaveAttribute("data-play", "waiting");
  });

  // The faded, used token is decoration, which the axe check leaves out (test 9). The
  // waiting token is at full colour, and axe checks it.
  it("marks the token as decoration only once the checks have run", () => {
    const { rerender } = render(<JwtChecks state="waiting" />);
    const token = () =>
      screen.getByText(jwtDrawing.token.signature).parentElement;
    expect(token()).not.toHaveAttribute("data-decorative");

    rerender(<JwtChecks state="playing" />);
    expect(token()).toHaveAttribute("data-decorative");

    rerender(<JwtChecks state="finished" />);
    expect(token()).toHaveAttribute("data-decorative");
  });

  it("shows the hint only when it is given", () => {
    const { rerender } = render(<JwtChecks state="waiting" />);
    expect(screen.queryByText("Hover to validate")).toBeNull();

    rerender(<JwtChecks state="waiting" hint="Hover to validate" />);
    expect(screen.getByText("Hover to validate")).toBeInTheDocument();
  });
});
