import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { setupDrawings } from "@/content/claude";
import { RuleFiles } from "@/pages/claude/RuleFiles";

const drawing = setupDrawings.rules;

function litRules() {
  return screen
    .getAllByRole("listitem")
    .filter((rule) => rule.className !== "")
    .map((rule) => rule.textContent);
}

function file(name: string) {
  return screen.getByRole("button", { name });
}

describe("RuleFiles", () => {
  // The pre-rendered HTML already shows a file and its rule.
  it("starts with the first file chosen and its rule lit", () => {
    render(<RuleFiles drawing={drawing} />);

    expect(file("Booking.cs")).toHaveAttribute("aria-pressed", "true");
    expect(litRules()).toEqual(["csharp.md"]);
  });

  it.each(drawing.files)(
    "choosing $name lights only $rule",
    async ({ name, rule }) => {
      const user = userEvent.setup();
      render(<RuleFiles drawing={drawing} />);

      await user.click(file(name));

      expect(litRules()).toEqual([rule]);
      for (const other of drawing.files) {
        expect(file(other.name)).toHaveAttribute(
          "aria-pressed",
          String(other.name === name),
        );
      }
    },
  );

  it("follows the pointer and the keyboard as well as a tap", async () => {
    const user = userEvent.setup();
    render(<RuleFiles drawing={drawing} />);

    await user.hover(file("ci.yml"));
    expect(litRules()).toEqual(["github.md"]);

    await user.tab();
    expect(file("Booking.cs")).toHaveFocus();
    expect(litRules()).toEqual(["csharp.md"]);
  });

  // The lit rule is shown by colour, so a screen reader is told in words.
  it("tells a screen reader which rule loads", async () => {
    const user = userEvent.setup();
    render(<RuleFiles drawing={drawing} />);

    await user.click(file("package.json"));

    expect(screen.getByText("package.json loads react.md.")).toHaveAttribute(
      "aria-live",
      "polite",
    );
  });
});
