import { describe, expect, it } from "vitest";
import { degree } from "@/content/education";
import {
  axaJob,
  careerBlocks,
  logisticsJob,
  logisticsYears,
  pageSuiteJob,
  pageSuiteRoles,
} from "@/content/experience";
import { testimonials } from "@/content/testimonials";
import { blockDates, monthIndex } from "@/lib/months";
import type { Month } from "@/types/content";

// Test 15: the career blocks and the PageSuite roles have the spec's dates, in order, with
// no gap or overlap (spec section 6.1.3a).
describe("the career dates (test 15)", () => {
  // Two neighbours touch when the second starts in the month the first ended, or the month
  // after. PageSuite ends in March 2023 and Logistics UK starts in it: the changeover month.
  function touches(end: Month, start: Month) {
    const step = monthIndex(start) - monthIndex(end);
    return step === 0 || step === 1;
  }

  it("has the spec's blocks, oldest first, each starting where the one before ends", () => {
    expect(
      careerBlocks.map(
        (block) => `${block.place}: ${block.start} to ${block.end}`,
      ),
    ).toEqual([
      "AXA PPP: 2018-08 to 2019-09",
      "University of Kent: 2019-10 to 2020-05",
      "PageSuite: 2020-06 to 2023-03",
      "Logistics UK: 2023-03 to now",
    ]);

    for (let index = 1; index < careerBlocks.length; index++) {
      const before = careerBlocks[index - 1];
      const block = careerBlocks[index];
      if (!before || !block || before.end === "now")
        throw new Error("A block runs to now too early");
      expect(touches(before.end, block.start), block.place).toBe(true);
    }
  });

  it("has the four PageSuite roles with the spec's dates", () => {
    expect(
      pageSuiteRoles.map(
        (role) => `${role.title}: ${role.start} to ${role.end}`,
      ),
    ).toEqual([
      "Junior Backend Developer: 2020-06 to 2021-05",
      "Backend Developer: 2021-06 to 2021-12",
      "Backend Technical Lead: 2022-01 to 2022-04",
      "Backend Team Lead: 2022-05 to 2023-03",
    ]);
  });

  it("has the four PageSuite roles end to end, from June 2020 to March 2023", () => {
    const pageSuite = careerBlocks.find(
      (block) => block.anchor === "pagesuite",
    );

    expect(pageSuiteRoles[0]?.start).toBe(pageSuite?.start);
    expect(pageSuiteRoles.at(-1)?.end).toBe(pageSuite?.end);
    for (let index = 1; index < pageSuiteRoles.length; index++) {
      const before = pageSuiteRoles[index - 1];
      const role = pageSuiteRoles[index];
      if (!before || !role) throw new Error("A role is missing");
      expect(monthIndex(role.start) - monthIndex(before.end), role.title).toBe(
        1,
      );
    }
  });

  it.each([logisticsJob, pageSuiteJob, axaJob])(
    "gives $name the same dates in its facts as on the timeline",
    (job) => {
      const block = careerBlocks.find(
        (candidate) => candidate.anchor === job.anchor,
      );
      const dates = job.facts.find((fact) => fact.term === "Dates");

      expect(block).toBeDefined();
      expect(dates?.detail).toBe(block && blockDates(block));
    },
  );
});

// Test 16: the Logistics UK years match spec section 6.1.3, and the 2026 projects have the
// months the owner approved on 2026-11-18.
describe("the Logistics UK years (test 16)", () => {
  it("has the spec's projects in each year, newest year first", () => {
    const years = logisticsYears.map(
      (year) =>
        `${year.year}: ${year.projects.map((project) => project.name).join(", ")}`,
    );

    expect(years).toEqual([
      "2026: PCN microservice, Restricted access, White labelling, Bulk imports, Inspections migration",
      "2025: Licence check, Grey fleet check",
      "2024: Unknown driver alert, Asset management migration",
      "earlier: A new marketing site for Vision, Many other projects",
    ]);
  });

  it("gives the 2026 projects the approved approximate months", () => {
    const year = logisticsYears.find((candidate) => candidate.year === "2026");

    expect(year?.aside).toBe("Approximate months");
    expect(
      year?.projects.map((project) => [project.name, project.months]),
    ).toEqual([
      ["PCN microservice", { start: 1, end: 12, phases: 3 }],
      ["Restricted access", { start: 3, end: 4 }],
      ["White labelling", { start: 4, end: 6 }],
      ["Bulk imports", { start: 6, end: 9, ongoing: true }],
      ["Inspections migration", { start: 9, end: 12, ongoing: true }],
    ]);
  });

  it("charts only 2026: earlier years have no months", () => {
    const charted = logisticsYears.filter((year) =>
      year.projects.some((project) => project.months),
    );

    expect(charted.map((year) => year.year)).toEqual(["2026"]);
  });

  // Spec section 6.1.3: projects are named in general terms only, with no code, internal
  // system names, client names or figures. Only the figures can be checked by a test; the
  // owner's wording review checks the rest.
  it("states no figures in the Logistics UK story or the project cards", () => {
    const texts = [
      logisticsJob.lead,
      ...logisticsJob.story,
      ...logisticsYears.flatMap((year) =>
        year.projects.flatMap((project) => [project.name, project.text]),
      ),
    ];

    expect(texts.filter((text) => /\d/.test(text))).toEqual([]);
  });
});

// The PageSuite quote and the AXA PPP grade repeat content from elsewhere, so they must
// match it (spec section 6.1.2, rule 4: no invented content).
describe("the content repeated from elsewhere", () => {
  it("quotes Jonathon Wigmore word for word, with his role and company", () => {
    const quote = pageSuiteJob.quote;
    const source = testimonials.find(
      (testimonial) => testimonial.name === quote?.name,
    );

    expect(source).toBeDefined();
    expect(source?.paragraphs.join(" ")).toContain(quote?.text);
    expect(quote?.role).toBe(source?.role);
    expect(quote?.company).toBe(source?.company);
  });

  it("gives AXA PPP the industry year's mark from the degree", () => {
    const placement = degree.grades.find((grade) => grade.placement);
    const fact = axaJob.facts.find((candidate) => candidate.term === "Grade");

    expect(placement?.mark).toBe(81);
    expect(fact?.detail).toBe(`${placement?.mark}% for the industry year`);
  });
});

// Spec section 6.1.9, item 2: the degree, the grade and the university come first.
describe("the education content", () => {
  it("names the degree with its grade, then the university", () => {
    expect(degree.title).toBe("1st Class BSc in Computer Science");
    expect(degree.about).toMatch(/^University of Kent, 2016 – 2020/);
  });

  it("has the four years in order, with the industry year as the placement", () => {
    expect(
      degree.grades.map((grade) => [grade.year, grade.mark, !!grade.placement]),
    ).toEqual([
      ["First year", 72, false],
      ["Second year", 74, false],
      ["Industry year", 81, true],
      ["Final year", 73, false],
    ]);
  });
});
