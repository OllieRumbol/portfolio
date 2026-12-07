import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";
import { placeLinks, skills, skillsKey } from "@/content/skills";
import { SkillMap } from "@/pages/experience/SkillMap";

async function renderMap() {
  const Stub = createRoutesStub([
    {
      path: "/",
      Component: () => (
        <SkillMap skills={skills} places={placeLinks} keyText={skillsKey} />
      ),
    },
  ]);
  render(<Stub />);
  return screen.findByText(/used at/);
}

// The places as links, by name, and the address each goes to.
function litPlaces() {
  return screen
    .getAllByRole("link")
    .map((link) => [link.textContent, link.getAttribute("href")]);
}

function usedAt(name: string) {
  const skill = skills.find((candidate) => candidate.name === name);
  if (!skill) throw new Error(`No skill called ${name}`);
  return skill.usedAt;
}

// Test 24: choosing a skill lights only its places, and only lit places are links that
// can be focused (spec section 6.1.4).
describe("SkillMap (test 24)", () => {
  it("starts with the first skill chosen, and links only its places", async () => {
    const line = await renderMap();

    expect(line).toHaveTextContent("C#: used at 7 places.");
    expect(screen.getByRole("button", { name: "C#" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(litPlaces().map(([name]) => name)).toEqual(usedAt("C#"));
  });

  it("lights only the chosen skill's places, each a link to that work", async () => {
    const user = userEvent.setup();
    const line = await renderMap();

    await user.click(screen.getByRole("button", { name: "Vue" }));

    expect(line).toHaveTextContent("Vue: used at 2 places.");
    expect(litPlaces()).toEqual([
      ["PageSuite", "#pagesuite"],
      ["Dynamic Vue Modal", "/projects/#earlier"],
    ]);
    expect(screen.getByRole("button", { name: "C#" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );

    await user.click(screen.getByRole("button", { name: "SQL" }));

    expect(litPlaces()).toEqual([
      ["Logistics UK", "#logistics"],
      ["University of Kent", "#education"],
    ]);
  });

  it("shows every place, but an unlit place is plain text that Tab skips", async () => {
    const user = userEvent.setup();
    await renderMap();
    await user.click(screen.getByRole("button", { name: "Java" }));

    for (const place of Object.keys(placeLinks)) {
      expect(screen.getByText(place)).toBeInTheDocument();
    }
    expect(litPlaces()).toEqual([["University of Kent", "#education"]]);

    // From the top, Tab reaches the one lit place, then passes over the nine unlit places
    // to the first skill.
    screen.getByRole("button", { name: "Java" }).blur();
    await user.tab();
    expect(
      screen.getByRole("link", { name: "University of Kent" }),
    ).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "C#" })).toHaveFocus();
  });

  it("makes a skill used in no work on this site plain dashed text, not a button", async () => {
    await renderMap();

    expect(screen.queryByRole("button", { name: "Python" })).toBeNull();
    expect(screen.getByText("Python").tagName).toBe("SPAN");
    expect(screen.getByText("Dashed").closest("p")).toHaveTextContent(
      `Dashed ${skillsKey}`,
    );
  });

  it("groups the skills under their headings, in the content's order", async () => {
    await renderMap();

    const groups = screen.getAllByRole("heading", { level: 3 });
    expect(groups.map((heading) => heading.textContent)).toEqual([
      "Languages",
      "Libraries and frameworks",
      "Automated testing",
      "Cloud and deployment",
      "Data and architecture",
      "Tools",
    ]);
    const tools = groups.at(-1)?.parentElement;
    if (!tools) throw new Error("No Tools group");
    expect(
      within(tools).getByRole("button", { name: "Claude Code" }),
    ).toBeVisible();
  });
});
