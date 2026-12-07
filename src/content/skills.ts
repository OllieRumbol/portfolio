import type { Place, Skill } from "@/types/content";

// The skills the owner agreed on 2026-11-11 (spec section 6.1.4), grouped and ordered as in
// the skill map in experience.html, current skills first. Where each was used comes from
// the same skill map. A skill with no places is one the owner has used, but not in work
// shown on this site.
export const skills: Skill[] = [
  {
    name: "C#",
    group: "Languages",
    usedAt: [
      "Logistics UK",
      "PageSuite",
      "AXA PPP",
      "JWT Validator",
      "Draughts Game",
      "Picktime Automation",
      "Tree Calculator",
    ],
  },
  {
    name: "TypeScript",
    group: "Languages",
    usedAt: ["PageSuite", "JWT Validator", "Draughts Game"],
  },
  {
    name: "JavaScript",
    group: "Languages",
    usedAt: ["AXA PPP", "Dynamic Vue Modal"],
  },
  { name: "HTML", group: "Languages", usedAt: [] },
  { name: "CSS", group: "Languages", usedAt: [] },
  { name: "SQL", group: "Languages", usedAt: ["Logistics UK"] },
  { name: "Java", group: "Languages", usedAt: ["University of Kent"] },
  { name: "Python", group: "Languages", usedAt: [] },
  {
    name: "React",
    group: "Libraries and frameworks",
    usedAt: ["Logistics UK", "AXA PPP", "JWT Validator", "Draughts Game"],
  },
  {
    name: "React Native",
    group: "Libraries and frameworks",
    usedAt: ["Logistics UK"],
  },
  {
    name: "Angular",
    group: "Libraries and frameworks",
    usedAt: ["Logistics UK"],
  },
  {
    name: "Vue",
    group: "Libraries and frameworks",
    usedAt: ["Dynamic Vue Modal"],
  },
  {
    name: ".NET",
    group: "Libraries and frameworks",
    usedAt: [
      "Logistics UK",
      "PageSuite",
      "AXA PPP",
      "JWT Validator",
      "Draughts Game",
      "Picktime Automation",
      "Tree Calculator",
    ],
  },
  { name: "ASP.NET Core", group: "Libraries and frameworks", usedAt: [] },
  {
    name: ".NET Framework (MVC and Web Forms)",
    group: "Libraries and frameworks",
    usedAt: ["Logistics UK", "PageSuite", "AXA PPP"],
  },
  { name: "Entity Framework", group: "Libraries and frameworks", usedAt: [] },
  { name: "Bootstrap", group: "Libraries and frameworks", usedAt: [] },
  {
    name: "MS Test",
    group: "Automated testing",
    usedAt: ["AXA PPP", "JWT Validator", "Tree Calculator"],
  },
  { name: "xUnit", group: "Automated testing", usedAt: [] },
  { name: "NUnit", group: "Automated testing", usedAt: [] },
  { name: "Selenium", group: "Automated testing", usedAt: ["AXA PPP"] },
  { name: "SpecFlow", group: "Automated testing", usedAt: ["AXA PPP"] },
  { name: "Playwright", group: "Automated testing", usedAt: ["JWT Validator"] },
  {
    name: "Azure",
    group: "Cloud and deployment",
    usedAt: ["Logistics UK", "AXA PPP", "Draughts Game", "Picktime Automation"],
  },
  {
    name: "Azure Functions",
    group: "Cloud and deployment",
    usedAt: ["Draughts Game", "Picktime Automation"],
  },
  {
    name: "AWS",
    group: "Cloud and deployment",
    usedAt: ["PageSuite", "Dynamic Vue Modal"],
  },
  {
    name: "YAML pipelines",
    group: "Cloud and deployment",
    usedAt: ["Logistics UK"],
  },
  {
    name: "GitHub Actions",
    group: "Cloud and deployment",
    usedAt: [
      "JWT Validator",
      "Draughts Game",
      "Picktime Automation",
      "Portfolio",
    ],
  },
  {
    name: "GitHub Pages",
    group: "Cloud and deployment",
    usedAt: ["JWT Validator", "Draughts Game", "Portfolio"],
  },
  { name: "IIS", group: "Cloud and deployment", usedAt: ["Logistics UK"] },
  {
    name: "SQL Server",
    group: "Data and architecture",
    usedAt: ["Logistics UK"],
  },
  { name: "MongoDB", group: "Data and architecture", usedAt: [] },
  {
    name: "Microservices",
    group: "Data and architecture",
    usedAt: ["Logistics UK"],
  },
  { name: "Visual Studio", group: "Tools", usedAt: [] },
  { name: "VS Code", group: "Tools", usedAt: [] },
  { name: "Git", group: "Tools", usedAt: [] },
  { name: "Fork", group: "Tools", usedAt: [] },
  { name: "Postman", group: "Tools", usedAt: [] },
  { name: "LINQPad", group: "Tools", usedAt: [] },
  { name: "Chocolatey", group: "Tools", usedAt: [] },
  {
    name: "Claude Code",
    group: "Tools",
    usedAt: [
      "JWT Validator",
      "Draughts Game",
      "Picktime Automation",
      "Portfolio",
    ],
  },
];

// Where each place in the skill map links to, in the order the map shows them. An address
// that starts with "#" is a section of the Experience page; the rest are on the Projects
// page.
export const placeLinks: Record<Place, string> = {
  "Logistics UK": "#logistics",
  PageSuite: "#pagesuite",
  "AXA PPP": "#axa",
  "University of Kent": "#education",
  "JWT Validator": "/projects/#jwt",
  "Draughts Game": "/projects/#draughts",
  "Picktime Automation": "/projects/#picktime",
  Portfolio: "/projects/#portfolio",
  "Tree Calculator": "/projects/#earlier",
  "Dynamic Vue Modal": "/projects/#earlier",
};

// The text of the Skills section, from experience.html.
export const skillsIntro =
  "Choose a skill to see where I have used it, at work and in my projects. Each place that lights up links to the work itself.";

export const skillsKey =
  "skills I have used, but not in work shown on this site.";
