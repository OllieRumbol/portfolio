import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Card } from "@/components/ui/Card";

describe("Card", () => {
  it("shows its content inside an article", () => {
    render(
      <Card>
        <h3>JWT Validator</h3>
      </Card>,
    );

    const card = screen.getByRole("article");
    expect(card).toContainElement(
      screen.getByRole("heading", { name: "JWT Validator" }),
    );
  });

  it("adds the class the page passes, for its place in the grid", () => {
    render(<Card className="span-4">Text</Card>);

    expect(screen.getByRole("article")).toHaveClass("span-4");
  });
});
