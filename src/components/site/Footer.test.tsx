import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Footer } from "@/components/site/Footer";

describe("Footer", () => {
  it("shows the name and the job title", () => {
    render(<Footer />);

    expect(
      screen.getByText("Oliver Bourne, Full Stack Developer"),
    ).toBeInTheDocument();
  });

  it.each([
    [
      "Message me on LinkedIn",
      "https://www.linkedin.com/in/oliver-bourne-a17aa91a3/",
    ],
    ["GitHub", "https://github.com/OllieRumbol"],
    ["Site source", "https://github.com/OllieRumbol/portfolio"],
  ])("links to %s in a new tab", (name, href) => {
    render(<Footer />);

    const link = screen.getByRole("link", { name });
    expect(link).toHaveAttribute("href", href);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });
});
