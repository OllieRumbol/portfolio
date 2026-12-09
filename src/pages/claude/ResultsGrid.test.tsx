import { act, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { results } from "@/content/claude";
import { ResultsGrid } from "@/pages/claude/ResultsGrid";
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
  vi.useRealTimers();
  vi.unstubAllGlobals();
  removeBrowserFakes();
});

function grid() {
  return screen.getByRole("list");
}

// The number each result shows, in the order of the content.
function shownNumbers() {
  return within(grid())
    .getAllByRole("listitem")
    .map((item) => item.querySelector("b")?.textContent);
}

const realNumbers = results.stats.map((stat) => String(stat.count));

describe("ResultsGrid", () => {
  it("shows each number with what was counted", () => {
    fakeIntersectionObserver(1);
    render(<ResultsGrid results={results} />);

    for (const stat of results.stats) {
      expect(within(grid()).getByText(stat.label)).toBeInTheDocument();
    }
  });

  // Spec section 6.1.6, item 3: the site states what was counted and the date of the count.
  it("says where the numbers come from and when they were counted", () => {
    fakeIntersectionObserver(1);
    render(<ResultsGrid results={results} />);

    expect(screen.getByText(results.counted)).toBeInTheDocument();
  });

  // The bar is a picture of the key, so a screen reader hears the numbers once, in words.
  it("says in words how many findings were fixed and declined", () => {
    fakeIntersectionObserver(1);
    render(<ResultsGrid results={results} />);
    const findings = results.stats.find((stat) => stat.split)!;
    const item = within(grid()).getByText(findings.label).closest("li")!;

    expect(item).toHaveTextContent(
      `${findings.split!.fixed} ${findings.split!.fixedLabel}`,
    );
    expect(item).toHaveTextContent(
      `${findings.split!.declined} ${findings.split!.declinedLabel}`,
    );
    expect(item.querySelector("[aria-hidden='true'] i")).not.toBeNull();
  });

  // A reader without JavaScript sees the real numbers (spec section 6.7).
  it("has the real numbers in the pre-rendered HTML", () => {
    const html = renderToString(<ResultsGrid results={results} />);

    expect(html).toContain('data-play="finished"');
    for (const number of realNumbers) {
      expect(html).toContain(`>${number}</b>`);
    }
  });

  it("counts up from zero when it comes on screen, and stops at the real numbers", () => {
    vi.useFakeTimers({
      toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"],
    });
    fakeIntersectionObserver(0);
    render(<ResultsGrid results={results} />);
    expect(grid()).toHaveAttribute("data-play", "waiting");
    expect(shownNumbers()).toEqual(realNumbers);

    scrollTo(1);
    expect(grid()).toHaveAttribute("data-play", "playing");
    expect(shownNumbers()).toEqual(realNumbers.map(() => "0"));

    act(() => {
      vi.advanceTimersByTime(550);
    });
    const halfway = shownNumbers().map(Number);
    results.stats.forEach((stat, index) => {
      expect(halfway[index]).toBeGreaterThan(0);
      expect(halfway[index]).toBeLessThan(stat.count);
    });

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(shownNumbers()).toEqual(realNumbers);
  });

  // A browser can stamp the first frame a little before the count starts.
  it("never counts below zero", () => {
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) => {
      frames.push(frame);
      return frames.length;
    });
    vi.stubGlobal("cancelAnimationFrame", () => undefined);
    fakeIntersectionObserver(0);
    render(<ResultsGrid results={results} />);
    scrollTo(1);

    act(() => {
      frames[0]?.(performance.now() - 20);
    });
    expect(shownNumbers()).toEqual(realNumbers.map(() => "0"));
  });

  // Spec section 6.5, item 9.
  it("shows the real numbers at once with reduced motion", () => {
    fakeMatchMedia(true);
    fakeIntersectionObserver(1);
    render(<ResultsGrid results={results} />);

    expect(grid()).toHaveAttribute("data-play", "finished");
    expect(shownNumbers()).toEqual(realNumbers);
  });
});
