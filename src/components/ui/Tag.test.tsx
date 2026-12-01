import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Tag } from "@/components/ui/Tag";

describe("Tag", () => {
  it("shows its name", () => {
    render(<Tag name=".NET" />);

    expect(screen.getByText(".NET")).toBeInTheDocument();
  });
});
