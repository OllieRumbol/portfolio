import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { caseStudies } from "@/content/projects";
import { ProjectIndex } from "@/pages/projects/ProjectIndex";

describe("ProjectIndex", () => {
  it("links to each case study on the page, in order", () => {
    render(<ProjectIndex studies={caseStudies} />);

    const index = screen.getByRole("navigation", {
      name: "Projects on this page",
    });
    const links = within(index).getAllByRole("link");

    expect(links.map((link) => link.getAttribute("href"))).toEqual(
      caseStudies.map((study) => `#${study.id}`),
    );
    caseStudies.forEach((study, index) => {
      expect(links[index]).toHaveTextContent(study.name);
      expect(links[index]).toHaveTextContent(study.kicker);
    });
  });
});
