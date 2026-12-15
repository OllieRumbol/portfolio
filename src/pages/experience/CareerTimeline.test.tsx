import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { careerBlocks } from "@/content/experience";
import { blockMonths } from "@/lib/months";
import { CareerTimeline } from "@/pages/experience/CareerTimeline";
import type { Month } from "@/types/content";

const logistics = careerBlocks.find((block) => block.kind === "now");

// The size of the Logistics UK block, and the labels under the timeline.
function read(page: ParentNode) {
  const block = page.querySelector<HTMLElement>('li:has(a[href="#logistics"])');
  const labels = [...page.querySelectorAll("[aria-hidden] span span")].map(
    (label) => label.textContent,
  );
  return {
    months: Number(block?.style.getPropertyValue("--months")),
    labels,
  };
}

// Test 23, the component half: "Now" is the build month in the pre-rendered HTML, and the
// reader's month after hydration (plan section 3.5).
describe("CareerTimeline (test 23)", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("draws the current block to the build month in the pre-rendered HTML", () => {
    vi.useFakeTimers({ now: new Date(2031, 4, 20) });
    if (!logistics) throw new Error("No current block");
    const page = document.createElement("div");

    page.innerHTML = renderToString(<CareerTimeline blocks={careerBlocks} />);

    expect(read(page).months).toBe(
      blockMonths(logistics, __BUILD_MONTH__ as Month),
    );
    expect(read(page).labels).not.toContain("2030");
  });

  it("draws the current block to the reader's month after hydration", () => {
    vi.useFakeTimers({ now: new Date(2031, 4, 20) });
    if (!logistics) throw new Error("No current block");

    const { container } = render(<CareerTimeline blocks={careerBlocks} />);

    expect(read(container).months).toBe(blockMonths(logistics, "2031-05"));
    expect(read(container).labels).toContain("2030");
    expect(read(container).labels.at(-1)).toBe("Now");
  });

  it("links each block to its section of the page", () => {
    render(<CareerTimeline blocks={careerBlocks} />);

    const links = screen.getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "#axa",
      "#education",
      "#pagesuite",
      "#logistics",
    ]);
  });
});
