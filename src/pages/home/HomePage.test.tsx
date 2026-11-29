import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "@/pages/home/HomePage";

describe("HomePage", () => {
  it("shows the owner's name as the page heading", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Oliver Bourne" }),
    ).toBeInTheDocument();
  });
});
