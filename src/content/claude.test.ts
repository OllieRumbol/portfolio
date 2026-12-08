import { describe, expect, it } from "vitest";
import {
  claudeHead,
  setupDrawings,
  setupParts,
  workLoop,
} from "@/content/claude";

const words = (text: string) => text.trim().split(/\s+/).length;

describe("the Claude page content", () => {
  // A reader who reads only the top sees one diagram and a summary of fewer than 100 words
  // (spec section 6.2).
  it("has a summary of fewer than 100 words", () => {
    expect(words(claudeHead.summary)).toBeLessThan(100);
  });

  it("says the loop has as many steps as it draws", () => {
    expect(workLoop.steps).toHaveLength(6);
    expect(claudeHead.summary).toContain("six steps");
  });

  // Every part of the setup that spec section 6.1.6 lists, apart from the templates, which
  // the planning skills cover, and the pace, which closes the page.
  it("covers every part of the setup", () => {
    expect(setupParts.map((part) => part.title)).toEqual([
      "Global instructions",
      "Rules for each technology",
      "Planning skills",
      "Task skill",
      "Reviewers",
      "Hooks",
      "Retrospectives",
      "Plugins",
      "Cost rule",
    ]);
    expect(setupParts[2]?.decision).toContain("templates");
  });

  // Spec section 6.1.6, item 2: each part is a decision with its reason, not a file.
  it.each(setupParts)(
    "$title has a decision, a reason and a drawing",
    (part) => {
      expect(part.decision).not.toBe("");
      expect(part.reason).not.toBe("");
      expect(part.drawing).toBeDefined();
    },
  );

  it("gives each part its own drawing", () => {
    const drawings = setupParts.map((part) => part.drawing);

    expect(new Set(drawings).size).toBe(drawings.length);
  });

  // Spec section 6.1.6, item 6, and plan section 3.7, step 4: the owner approves each
  // extract before release, so none is approved here.
  it("marks every extract as not approved", () => {
    const extracts = setupParts.flatMap((part) =>
      part.extract ? [part.extract] : [],
    );

    expect(extracts.length).toBeGreaterThan(0);
    for (const extract of extracts) {
      expect(extract.approved, extract.text).toBe(false);
    }
  });

  it("keeps each extract short", () => {
    for (const part of setupParts) {
      if (part.extract) expect(words(part.extract.text)).toBeLessThan(25);
    }
  });

  // The numbers in a part's heading and in its drawing are the same count.
  describe("the drawings agree with the text", () => {
    const part = (title: string) =>
      setupParts.find((each) => each.title === title);

    it("draws CLAUDE.md at the length its heading gives", () => {
      const [first, today] = setupDrawings.trim;

      expect(part("Global instructions")?.meta).toBe(
        `CLAUDE.md, ${today.lines} lines`,
      );
      expect(part("Global instructions")?.reason).toContain(
        `started at ${first.lines} lines and is ${today.lines} today`,
      );
    });

    it("names each rule its heading counts, and a file for each", () => {
      const { files, rules } = setupDrawings.rules;

      expect(part("Rules for each technology")?.meta).toMatch(
        new RegExp(`^${rules.length} rules,`),
      );
      expect(new Set(files.map((file) => file.rule))).toEqual(new Set(rules));
    });

    it("shows each plugin its heading counts", () => {
      expect(part("Plugins")?.meta).toBe(
        `${setupDrawings.plugins.length} enabled`,
      );
    });

    // The JWT Validator site had a retrospective for each of its three phases.
    it("lists each retrospective the top of the page counts", () => {
      const projects = setupDrawings.retros.length;
      const retrospectives = projects + 2;

      expect(claudeHead.facts).toContainEqual({
        term: "Retrospectives",
        detail: `${retrospectives}, across ${projects} projects`,
      });
      expect(setupDrawings.retros).toContainEqual({
        project: "JWT Validator site, phases 1 to 3",
        when: "28 Oct to 4 Nov",
      });
    });
  });
});
