import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Chip } from "@/components/ui/Chip";

describe("Chip", () => {
  it("shows its text, with the dot hidden from assistive technology", () => {
    render(<Chip text="Full Stack Developer at Logistics UK" />);

    const chip = screen.getByText("Full Stack Developer at Logistics UK");
    const dot = chip.querySelector("span");
    expect(chip).toHaveTextContent(/^Full Stack Developer at Logistics UK$/);
    expect(dot).toHaveAttribute("aria-hidden", "true");
  });
});
