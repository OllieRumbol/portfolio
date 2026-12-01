import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";
import { Section } from "@/components/ui/Section";

describe("Section", () => {
  it("is a region named by its heading, with its content", () => {
    render(
      <Section heading="Experience, drawn to scale">
        <p>The career strip</p>
      </Section>,
    );

    const section = screen.getByRole("region", {
      name: "Experience, drawn to scale",
    });
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Experience, drawn to scale",
      }),
    ).toBeInTheDocument();
    expect(section).toHaveTextContent("The career strip");
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("adds the class the page passes, for the content width", () => {
    render(
      <Section heading="Experience, drawn to scale" className="wrap">
        <p>The career strip</p>
      </Section>,
    );

    expect(screen.getByRole("region")).toHaveClass("wrap");
  });

  it("shows the link beside the heading when it has one", async () => {
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => (
          <Section
            heading="Experience, drawn to scale"
            link={{ label: "Read my experience in full", href: "/experience" }}
          >
            <p>The career strip</p>
          </Section>
        ),
      },
    ]);
    render(<Stub />);

    const link = await screen.findByRole("link", {
      name: "Read my experience in full",
    });
    expect(link).toHaveAttribute("href", "/experience");
  });
});
