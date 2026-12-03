import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PicktimeBooking } from "@/components/drawings/PicktimeBooking";
import { picktimeDrawing } from "@/content/projects";

describe("PicktimeBooking", () => {
  it("books one target in each hour, three in all, and shows the result", () => {
    const { container } = render(<PicktimeBooking state="finished" />);

    expect(container.querySelectorAll("[class*='booked']")).toHaveLength(
      picktimeDrawing.hours.length,
    );
    expect(screen.getByText(picktimeDrawing.result)).toBeInTheDocument();
    expect(screen.getByText(picktimeDrawing.runsAt)).toBeInTheDocument();
  });

  it("times each step of the run in order, the refusal before its booking", () => {
    const { container } = render(<PicktimeBooking state="playing" />);

    const times = [...container.querySelectorAll<HTMLElement>("[style]")]
      .map((cell) => cell.style.getPropertyValue("--at"))
      .filter(Boolean);
    expect(times).toEqual(["0.70s", "1.10s", "1.50s", "1.90s"]);
    expect(container.querySelector("[class*='refused']")).not.toBeNull();
  });

  it("puts its state in data-play", () => {
    const { container } = render(<PicktimeBooking state="waiting" />);

    expect(container.firstElementChild).toHaveAttribute("data-play", "waiting");
  });
});
