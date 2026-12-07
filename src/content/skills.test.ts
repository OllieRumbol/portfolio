import { describe, expect, it } from "vitest";
import { placeLinks, skills } from "@/content/skills";

// The list the owner agreed on 2026-11-11 (spec section 6.1.4). The grouping and order are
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
  "Angular",
  "Vue",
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
  "SQL Server",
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

  it("links every place a skill was used to a place in the map", () => {
    const places = Object.keys(placeLinks);
    for (const skill of skills) {
      for (const place of skill.usedAt) {
        expect(places, `${skill.name} at ${place}`).toContain(place);
      }
    }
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
