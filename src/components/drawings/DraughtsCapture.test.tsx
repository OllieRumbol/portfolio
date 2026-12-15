import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DraughtsCapture } from "@/components/drawings/DraughtsCapture";
import { draughtsCapture } from "@/content/projects";

describe("DraughtsCapture", () => {
  it("draws every piece of the position, each on its own square", () => {
    const { container } = render(<DraughtsCapture state="finished" />);

    const squares = [...container.querySelectorAll<HTMLElement>("i")].map(
      (piece) =>
        `${piece.style.getPropertyValue("--x")},${piece.style.getPropertyValue("--y")}`,
    );
    // The moving man is drawn where it lands; the taken man stays, hidden by the styles.
    const { light, dark, move } = draughtsCapture;
    const expected = [
      ...light.filter((s) => !(s.x === move.from.x && s.y === move.from.y)),
      move.to,
      ...dark,
    ].map(({ x, y }) => `${x},${y}`);
    expect(squares.sort()).toEqual(expected.sort());
  });

  it("puts its state in data-play, and shows the hint it is given", () => {
    const { container } = render(
      <DraughtsCapture state="playing" hint="Hover to see a capture" />,
    );

    expect(container.firstElementChild).toHaveAttribute("data-play", "playing");
    expect(screen.getByText("Hover to see a capture")).toBeInTheDocument();
  });
});
