import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { VueModal } from "@/components/drawings/VueModal";

describe("VueModal", () => {
  it("loads the script and opens the login modal over the old page", () => {
    render(<VueModal state="finished" />);

    expect(screen.getByText("vue.js loaded")).toBeInTheDocument();
    expect(screen.getByText("Log in")).toBeInTheDocument();
  });

  it("puts its state in data-play", () => {
    const { container } = render(<VueModal state="waiting" />);

    expect(container.firstElementChild).toHaveAttribute("data-play", "waiting");
  });
});
