import { describe, expect, it } from "vitest";
import { axaJob, logisticsJob, pageSuiteJob } from "@/content/experience";
import { placeLinks, skills } from "@/content/skills";
import type { Place } from "@/types/content";

// The list the owner agreed on 2026-11-11, with the skills added on 2026-12-07 (spec section
// 6.1.4). The grouping and order are
// design decisions, so only the names are checked here.
const agreedSkills = [
  "C#",
  "TypeScript",
  "JavaScript",
  "HTML",
  "CSS",
  "SQL",
  "Java",
  "Python",
  "React",
  "React Native",
  "Expo",
  "Vite",
  "Angular",
  "AngularJS",
  "Vue",
  "jQuery",
  ".NET",
  "ASP.NET Core",
  ".NET Framework (MVC and Web Forms)",
  "Entity Framework",
  "Bootstrap",
  "MS Test",
  "xUnit",
  "NUnit",
  "Selenium",
  "SpecFlow",
  "Playwright",
  "Vitest",
  "SQL Server",
  "Dapper",
  "MongoDB",
  "Azure",
  "Azure Functions",
  "AWS",
  "YAML pipelines",
  "GitHub Actions",
  "GitHub Pages",
  "IIS",
  "Microservices",
  "Visual Studio",
  "VS Code",
  "Git",
  "Fork",
  "Postman",
  "LINQPad",
  "Chocolatey",
  "Claude Code",
];

const removedSkills = [
  "Go",
  "Erlang",
  "NetBeans",
  "IntelliJ",
  "LINQ",
  "Newtonsoft",
  ".NET 5",
  "Create React App",
  "C++",
];

// Test 14: every place in the skill map exists, every agreed skill is there once, and no
// removed skill is there.
describe("the skill map content (test 14)", () => {
  const names = skills.map((skill) => skill.name);

  it("has every agreed skill exactly once, and nothing else", () => {
    expect([...names].sort()).toEqual([...agreedSkills].sort());
  });

  it("has no skill from the removed list, and no version number", () => {
    for (const removed of removedSkills) {
      expect(names, removed).not.toContain(removed);
    }
    expect(names.filter((name) => /\d/.test(name))).toEqual([]);
  });

  it("names each place once in each skill", () => {
    for (const skill of skills) {
      expect(new Set(skill.usedAt).size, skill.name).toBe(skill.usedAt.length);
    }
  });
  // The Experience page has these sections; the Projects page has the rest (test 3 opens
  // each link in the browser).
  it("links each place to a section of the Experience page or the Projects page", () => {
    for (const [place, href] of Object.entries(placeLinks)) {
      expect(href, place).toMatch(
        /^#(logistics|pagesuite|axa|education)$|^\/projects\/#[a-z]+$/,
      );
    }
  });
});

// Each job's technology list is a short choice from the skills used at that job (spec
// section 6.1.4, item 3). The lists use shorter names for the .NET Framework skill.
const shortNames: Record<string, string> = {
  ".NET Framework": ".NET Framework (MVC and Web Forms)",
  ".NET MVC": ".NET Framework (MVC and Web Forms)",
  "Web Forms": ".NET Framework (MVC and Web Forms)",
};

describe("each job's technology list", () => {
  it.each([logisticsJob, pageSuiteJob, axaJob])(
    "$name names only skills the skill map links to $name",
    (job) => {
      const usedHere = skills
        .filter((skill) => skill.usedAt.includes(job.name as Place))
        .map((skill) => skill.name);

      for (const name of job.technology) {
        expect(usedHere, name).toContain(shortNames[name] ?? name);
      }
    },
  );
});
