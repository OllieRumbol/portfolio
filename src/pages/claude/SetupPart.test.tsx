import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { setupDrawings, setupParts } from "@/content/claude";
import { SetupPart } from "@/pages/claude/SetupPart";
import type { SetupPart as SetupPartContent } from "@/types/content";
import {
  fakeIntersectionObserver,
  fakeMatchMedia,
  removeBrowserFakes,
} from "@/test/browserFakes";

beforeEach(() => {
  fakeMatchMedia(false);
  fakeIntersectionObserver(1);
});

afterEach(() => {
  removeBrowserFakes();
});

const part = (title: string) =>
  setupParts.find((each) => each.title === title) as SetupPartContent;

describe("SetupPart", () => {
  // Spec section 6.1.6, item 2.
  it.each(setupParts)("shows $title's decision and its reason", (content) => {
    render(<SetupPart part={content} />);

    const card = screen.getByRole("article");
    expect(
      within(card).getByRole("heading", { level: 3, name: content.title }),
    ).toBeInTheDocument();
    expect(within(card).getByText(content.meta)).toBeInTheDocument();
    expect(within(card).getByText(content.decision)).toBeInTheDocument();
    expect(within(card).getByText(content.reason)).toBeInTheDocument();
  });

  it("quotes the extract word for word, and names its file", () => {
    const content = part("Task skill");
    render(<SetupPart part={content} />);

    const quote = screen.getByRole("blockquote");
    expect(quote).toHaveTextContent(`“${content.extract?.text}”`);
    expect(screen.getByText(content.extract?.source ?? "").tagName).toBe(
      "CITE",
    );
  });

  it("shows where a part came from", () => {
    render(<SetupPart part={part("Task skill")} />);

    expect(
      screen.getByText("From the Picktime retrospective"),
    ).toBeInTheDocument();
  });

  it("shows no quote for a part without an extract", () => {
    render(<SetupPart part={part("Reviewers")} />);

    expect(screen.queryByRole("blockquote")).not.toBeInTheDocument();
  });

  describe("its drawing", () => {
    it("draws CLAUDE.md today shorter than at the start, to scale", () => {
      render(<SetupPart part={part("Global instructions")} />);

      const [first, today] = setupDrawings.trim;
      const bars = screen
        .getByText(today.when)
        .closest("[data-play]")
        ?.querySelectorAll("i");
      const widths = [...(bars ?? [])].map((bar) =>
        parseFloat(bar.style.width),
      );
      expect(widths[0]).toBe(100);
      expect(widths[1]).toBeCloseTo((today.lines / first.lines) * 100, 3);
    });

    it("shows a file and the rule it loads", () => {
      render(<SetupPart part={part("Rules for each technology")} />);

      expect(
        screen.getByRole("group", { name: "Choose a file" }),
      ).toBeInTheDocument();
    });

    it("shows the planning documents in the order they are approved", () => {
      render(<SetupPart part={part("Planning skills")} />);

      expect(screen.getByText("spec.md").closest("p")).toHaveTextContent(
        "spec.md→plan.md→tasks.md→review-plan",
      );
    });

    it("shows what a reviewer sees and never sees", () => {
      render(<SetupPart part={part("Reviewers")} />);

      const { yes, no } = setupDrawings.sees;
      expect(screen.getByText(yes.text, { exact: false })).toBeInTheDocument();
      expect(screen.getByText(no.text).tagName).toBe("S");
    });

    it("shows what a project's tests may call, and what they never call", () => {
      render(<SetupPart part={part("Project safety rules")} />);

      const { yes, no } = setupDrawings.safety;
      expect(screen.getByText(yes.name)).toBeInTheDocument();
      expect(screen.getByText(yes.text, { exact: false })).toBeInTheDocument();
      expect(screen.getByText(no.name)).toBeInTheDocument();
      expect(screen.getByText(no.text).tagName).toBe("S");
    });

    it("shows a design approved at both widths, and missing content kept visible", () => {
      render(<SetupPart part={part("Design rules")} />);

      const { widths, approved, caption, missing } = setupDrawings.frames;
      for (const width of widths) {
        expect(screen.getByText(width).tagName).toBe("FIGCAPTION");
      }
      expect(screen.getByText(approved).closest("[data-play]")).toHaveAttribute(
        "data-play",
        "playing",
      );
      expect(screen.getByText(caption)).toBeInTheDocument();
      expect(screen.getByText(missing)).toBeInTheDocument();
    });

    it("marks where a session is compacted, to scale, then a clean session", () => {
      render(<SetupPart part={part("Session limits")} />);

      const { label, compactsAt, contextWindow, flow } = setupDrawings.meter;
      const meter = screen.getByRole("img", { name: label });
      expect(meter).toHaveAttribute("data-play", "playing");
      expect(meter.style.getPropertyValue("--share")).toBe(
        `${(compactsAt / contextWindow) * 100}%`,
      );
      expect(screen.getByText(flow[0]).closest("p")).toHaveTextContent(
        flow.join("→"),
      );
    });

    it("lists each required check before the merge, with no bypass", () => {
      render(<SetupPart part={part("GitHub policy")} />);

      const { checks, merge, bypass } = setupDrawings.checks;
      expect(screen.getByRole("list")).toHaveAttribute("data-play", "playing");
      expect(
        screen.getAllByRole("listitem").map((item) => item.textContent),
      ).toEqual([...checks, `${merge} ${bypass}`]);
    });

    it("shows a blocked turn, with the failed build line marked", () => {
      render(<SetupPart part={part("Hooks")} />);

      const lines = setupDrawings.terminal.lines;
      const terminal = screen.getByText(lines[0].text).closest("pre");
      expect(terminal?.textContent).toBe(
        lines.map((line) => line.text).join("\n"),
      );

      // Plan section 3.6: red marks only the failed build line, green only the fix.
      const spans = [...(terminal?.querySelectorAll("span") ?? [])];
      const marked = (kind: string) =>
        spans
          .filter((span) => span.className.includes(kind))
          .map((span) => span.textContent?.trim());
      expect(marked("error")).toEqual([
        "error CS0103: The name 'board' does not exist in the current context",
      ]);
      expect(marked("ok")).toEqual(["> Fixed. Build succeeded. Turn ends."]);
    });

    it("lists every retrospective with its date", () => {
      render(<SetupPart part={part("Retrospectives")} />);

      const list = screen.getByRole("list");
      expect(
        within(list)
          .getAllByRole("listitem")
          .map((item) => item.textContent),
      ).toEqual(
        setupDrawings.retros.map((retro) => `${retro.project} ${retro.when}`),
      );
    });

    it("names every plugin", () => {
      render(<SetupPart part={part("Plugins")} />);

      for (const plugin of setupDrawings.plugins) {
        expect(screen.getByText(plugin)).toBeInTheDocument();
      }
      expect(
        screen.getByText(setupDrawings.reactOnlyPlugin),
      ).toBeInTheDocument();
    });

    it("gives each Azure project's budget", () => {
      render(<SetupPart part={part("Cost rule")} />);

      for (const budget of setupDrawings.budgets) {
        expect(screen.getByText(budget.project).tagName).toBe("DT");
        expect(screen.getByText(budget.text).tagName).toBe("DD");
      }
    });
  });
});
