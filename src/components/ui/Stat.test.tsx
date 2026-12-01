import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Stat } from "@/components/ui/Stat";

describe("Stat", () => {
  it("shows the number and what was counted", () => {
    render(<Stat stat={{ value: "122", label: "test methods" }} />);

    expect(screen.getByText("122")).toBeInTheDocument();
    expect(screen.getByText("test methods")).toBeInTheDocument();
  });
});
