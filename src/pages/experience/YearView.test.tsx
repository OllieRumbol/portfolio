import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { logisticsYears } from "@/content/experience";
import { YearView } from "@/pages/experience/YearView";
import {
  fakeIntersectionObserver,
  fakeMatchMedia,
  removeBrowserFakes,
} from "@/test/browserFakes";

function shownPanels() {
  return screen
    .getAllByRole("tabpanel", { hidden: true })
    .filter((panel) => !panel.hidden)
    .map((panel) => panel.getAttribute("aria-labelledby"))
    .map((id) => (id ? document.getElementById(id)?.textContent : null));
}

describe("YearView", () => {
  beforeEach(() => {
    fakeMatchMedia(false);
    fakeIntersectionObserver(1);
  });

  afterEach(() => {
    vi.useRealTimers();
    removeBrowserFakes();
  });

  // Plan section 3.5: without JavaScript, every year shows, each under its own label.
  it("puts every year, with its label, in the pre-rendered HTML", () => {
    const page = document.createElement("div");
    page.innerHTML = renderToString(<YearView years={logisticsYears} />);

    const labels = [...page.querySelectorAll("h4")].map((h) => h.textContent);
    expect(labels).toEqual(["2026", "2025", "2024", "Earlier"]);
    for (const year of logisticsYears) {
      for (const project of year.projects) {
        expect(page).toHaveTextContent(project.name);
      }
    }
    expect(page.querySelectorAll("[hidden], [role=tablist]")).toHaveLength(0);
  });

  it("shows the newest year, and a tab chooses another", async () => {
    const user = userEvent.setup();
    render(<YearView years={logisticsYears} />);

    expect(shownPanels()).toEqual(["2026"]);
    expect(screen.getByRole("tab", { name: "2026" })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    await user.click(screen.getByRole("tab", { name: "2024" }));

    expect(shownPanels()).toEqual(["2024"]);
    const panel = screen.getByRole("tabpanel");
    expect(within(panel).getByText("Unknown driver alert")).toBeVisible();
  });

  it("moves between the tabs with the arrow keys, Home and End", async () => {
    const user = userEvent.setup();
    render(<YearView years={logisticsYears} />);

    await user.tab();
    expect(screen.getByRole("tab", { name: "2026" })).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "2025" })).toHaveFocus();
    expect(shownPanels()).toEqual(["2025"]);

    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "Earlier" })).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "2026" })).toHaveFocus();

    await user.keyboard("{ArrowLeft}{Home}");
    expect(shownPanels()).toEqual(["2026"]);
  });

  it('charts 2026 only, with "Now" only while the reader is in 2026', () => {
    vi.useFakeTimers({ now: new Date(2027, 1, 10), shouldAdvanceTime: true });
    render(<YearView years={logisticsYears} />);

    const chart = screen.getByRole("img", {
      name: /^2026 projects by month\./,
    });
    expect(chart).toHaveAccessibleName(
      "2026 projects by month. PCN microservice: All year, in three phases. Restricted access: March to April. White labelling: April to June. Bulk imports: June to September, more to do. Inspections migration: September onwards, into 2027.",
    );
    expect(chart).not.toHaveTextContent("Now");
    expect(screen.getAllByRole("img", { hidden: true })).toHaveLength(1);
  });

  it('marks "Now" in the 2026 chart in the reader\'s month', () => {
    vi.useFakeTimers({ now: new Date(2026, 9, 10), shouldAdvanceTime: true });
    render(<YearView years={logisticsYears} />);

    const chart = screen.getByRole("img", {
      name: /^2026 projects by month\./,
    });
    expect(chart).toHaveTextContent("Now");
    expect(chart.style.getPropertyValue("--now")).toBe(
      `${((9.5 / 12) * 100).toFixed(2)}%`,
    );
  });
});
