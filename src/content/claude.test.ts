import { describe, expect, it } from "vitest";
import {
  claudeHead,
  claudeTeaser,
  results,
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

  it("quotes the results' own counts in its summary", () => {
    const [tasks, pullRequests, , findings] = results.stats;
    expect(claudeHead.summary).toContain(
      `${tasks.count} tasks, ${pullRequests.count} pull requests and ${findings.count} review findings`,
    );
  });

  // Every part of the setup that spec section 6.1.6 lists, apart from the templates, which
  // the planning skills cover, and the pace, which closes the page.
  it("covers every part of the setup", () => {
    expect(setupParts.map((part) => part.title)).toEqual([
      "Global instructions",
      "Project safety rules",
      "Rules for each technology",
      "Planning skills",
      "Design rules",
      "Task skill",
      "Session limits",
      "Reviewers",
      "Hooks",
      "GitHub policy",
      "Retrospectives",
      "Plugins",
      "Cost rule",
    ]);
    expect(
      setupParts.find((part) => part.title === "Planning skills")?.decision,
    ).toContain("templates");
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
  // extract. These are the texts, and the files they are quoted from, that the owner
  // approved on 2026-12-15. An approved extract whose text or source changes needs the
  // owner's approval again, so it must be marked
  // `approved: false` until then. Release check test 19 fails on any unapproved extract.
  it("marks an extract approved only with the text and source the owner approved", () => {
    const approvedExtracts = [
      {
        text: "Do not write production code for non-trivial work until the requirements, design and tasks are reviewed and approved.",
        source: "CLAUDE.md",
      },
      {
        text: "Booking requests are real.",
        source: "Picktime Automation, CLAUDE.md",
      },
      {
        text: "Your job is to find what will go wrong during coding if the documents are approved as they are.",
        source: "review-plan",
      },
      { text: "Do not invent or reword what a page says", source: "CLAUDE.md" },
      {
        text: "Calling this skill is the explicit request to commit and push. Do not merge.",
        source: "do-task",
      },
      {
        text: "Every call re-reads the whole conversation",
        source: "CLAUDE.md",
      },
      {
        text: "Stop hook: do not end a turn with C# code that does not build.",
        source: "dotnet_build_check.py",
      },
      {
        text: "Every change reaches the default branch through a pull request.",
        source: "github.md",
      },
      {
        text: "A lesson only helps if it changes something Claude reads next time.",
        source: "retrospective",
      },
      {
        text: "Do not add a paid service, or upgrade a plan, without explicit approval.",
        source: "CLAUDE.md",
      },
    ];
    const approved = setupParts.flatMap((part) =>
      part.extract?.approved
        ? [{ text: part.extract.text, source: part.extract.source }]
        : [],
    );

    expect(approved.length).toBeGreaterThan(0);
    for (const extract of approved) {
      expect(approvedExtracts, extract.text).toContainEqual(extract);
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
        `${setupDrawings.plugins.length} enabled, and 1 in React projects`,
      );
    });

    it("compacts a session where its heading says", () => {
      const { compactsAt, contextWindow, label, scale } = setupDrawings.meter;

      expect(part("Session limits")?.meta).toMatch(
        new RegExp(`^Compacts at ${compactsAt / 1000}K,`),
      );
      expect(scale).toContain(`${compactsAt / 1000}K`);
      expect(label).toBe(
        `A session is compacted at ${compactsAt / 1000}K of its ${contextWindow / 1_000_000}M context`,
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

  // Spec section 6.1.6, item 4. The release check (test 19) also looks for it on the page.
  it("gives the date the page last changed", () => {
    const lastUpdated = claudeHead.facts.find(
      (fact) => fact.term === "Last updated",
    );

    expect(lastUpdated?.detail).toMatch(/^\d{1,2} [A-Z][a-z]+ \d{4}$/);
  });

  // The home page teaser sums up the loop, so it must not contradict it.
  it("says on the home page what the loop says about the reviews", () => {
    const review = (steps: { name: string; note: string }[]) =>
      steps.find((step) => step.name === "Review")?.note;

    expect(review(claudeTeaser.steps)).toBe(review(workLoop.steps));
    expect(claudeTeaser.about).not.toMatch(/five steps/);
  });

  // Spec section 6.1.6, item 3.
  describe("the results", () => {
    it("says what was counted and when", () => {
      expect(results.counted).toMatch(
        /^Counted from the project’s repository and its pull requests on \d{1,2} [A-Z][a-z]+ \d{4}\./,
      );
    });

    it("splits every review finding into fixed or declined", () => {
      const findings = results.stats.find((stat) => stat.split);

      expect(findings?.split).toBeDefined();
      expect(findings!.split!.fixed + findings!.split!.declined).toBe(
        findings!.count,
      );
    });

    // The section SHALL NOT measure speed: no days, weeks or hours.
    it("measures no speed", () => {
      const speed = /\b(day|week|hour|month)s?\b/i;

      expect(results.text).not.toMatch(speed);
      for (const stat of results.stats) {
        expect(stat.label).not.toMatch(speed);
      }
    });
  });
});
