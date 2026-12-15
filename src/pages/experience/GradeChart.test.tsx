import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { degree } from "@/content/education";
import { GradeChart } from "@/pages/experience/GradeChart";
import {
  fakeIntersectionObserver,
  fakeMatchMedia,
  removeBrowserFakes,
} from "@/test/browserFakes";

describe("GradeChart", () => {
  beforeEach(() => {
    fakeMatchMedia(false);
    fakeIntersectionObserver(1);
  });

  afterEach(() => {
    removeBrowserFakes();
  });

  it("tells a reader who cannot see it each year's mark against a first", () => {
    render(<GradeChart grades={degree.grades} />);

    expect(screen.getByRole("img")).toHaveAccessibleName(
      "Grades by year: first year 72%, second year 74%, industry year 81%, final year 73%. Every year is above the first-class mark of 70%.",
    );
  });

  it("says every year is above the mark for a first only when it is", () => {
    const grades = [
      { year: "First year", mark: 72, modules: [] },
      { year: "Second year", mark: 65, modules: [] },
    ];
    render(<GradeChart grades={grades} />);

    expect(screen.getByRole("img")).toHaveAccessibleName(
      "Grades by year: first year 72%, second year 65%.",
    );
  });

  it("draws each bar from 50% to its mark, with the line for a first at 70%", () => {
    render(<GradeChart grades={degree.grades} />);

    const chart = screen.getByRole("img");
    const bars = [...chart.querySelectorAll("i")].map((bar) =>
      bar.style.getPropertyValue("--height"),
    );
    expect(bars).toEqual(["0.55", "0.6", "0.775", "0.575"]);
    expect(chart.style.getPropertyValue("--line-at")).toBe("0.5");
    expect(
      screen.getByText("70%, the mark for a first. The bars start at 50%."),
    ).toBeInTheDocument();
  });
});
