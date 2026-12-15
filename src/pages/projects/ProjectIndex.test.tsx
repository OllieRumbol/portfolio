import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { caseStudies } from "@/content/projects";
import { ProjectIndex } from "@/pages/projects/ProjectIndex";
import type { CaseStudy } from "@/types/content";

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

  // Spec section 6.1.5, item 5: a project is added with content only. One with no drawing
  // gets the plain mark.
  it("lists a case study added with content only, with a mark", () => {
    const [first] = caseStudies;
    const added: CaseStudy = {
      ...first,
      id: "made-up",
      name: "Made-up Project",
      drawing: undefined,
    };

    render(<ProjectIndex studies={[...caseStudies, added]} />);

    const link = screen.getByRole("link", { name: /Made-up Project/ });
    expect(link).toHaveAttribute("href", "#made-up");
    expect(link.querySelector("svg")).not.toBeNull();
  });
});
