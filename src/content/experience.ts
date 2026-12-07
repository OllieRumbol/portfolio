import type { CareerBlock, Job, Role, Year } from "@/types/content";

// The career at a glance, oldest first (plan section 3.4, spec sections 6.1.3 and 6.1.3a).
// The dates come from the old About page, except the final year at the University of
// Kent: its months come from the approved design, experience.html. Each anchor is the
// section of the Experience page that the block links to.
export const careerBlocks: CareerBlock[] = [
  {
    title: "Software Developer",
    place: "AXA PPP",
    start: "2018-08",
    end: "2019-09",
    kind: "work",
    anchor: "axa",
  },
  {
    title: "Final year",
    place: "University of Kent",
    start: "2019-10",
    end: "2020-05",
    kind: "study",
    anchor: "education",
  },
  {
    title: "Junior Developer to Team Lead",
    place: "PageSuite",
    start: "2020-06",
    end: "2023-03",
    kind: "work",
    anchor: "pagesuite",
  },
  {
    title: "Full Stack Developer",
    place: "Logistics UK",
    start: "2023-03",
    end: "now",
    kind: "now",
    anchor: "logistics",
  },
];

// The four roles at PageSuite, in the order the owner held them, with the dates from his
// LinkedIn profile (spec section 6.1.3a). T14 writes each role's text.
export const pageSuiteRoles: Role[] = [
  {
    title: "Junior Backend Developer",
    shortTitle: "Junior",
    start: "2020-06",
    end: "2021-05",
    text: "[PLACEHOLDER: Junior Backend Developer role text, T14]",
  },
  {
    title: "Backend Developer",
    shortTitle: "Developer",
    start: "2021-06",
    end: "2021-12",
    text: "[PLACEHOLDER: Backend Developer role text, T14]",
  },
  {
    title: "Backend Technical Lead",
    shortTitle: "Tech lead",
    start: "2022-01",
    end: "2022-04",
    text: "[PLACEHOLDER: Backend Technical Lead role text, T14]",
  },
  {
    title: "Backend Team Lead",
    shortTitle: "Team lead",
    start: "2022-05",
    end: "2023-03",
    text: "[PLACEHOLDER: Backend Team Lead role text, T14]",
  },
];

// The line under the Experience page's title, from experience.html.
export const experienceIntro =
  "Three companies since 2018: an industry year at AXA PPP, nearly three years at PageSuite rising from junior developer to team lead, and, since March 2023, full stack developer at Logistics UK, with dozens of projects delivered.";

// The current role, written from the facts in spec section 6.1.3. Projects are named and
// described in general terms only, so nothing confidential is published.
export const logisticsJob: Job = {
  anchor: "logistics",
  kicker: "Now",
  name: "Logistics UK",
  facts: [
    { term: "Role", detail: "Full Stack Developer" },
    { term: "Dates", detail: "March 2023 – now" },
    {
      term: "Where",
      detail: "Mostly remote. Office in Royal Tunbridge Wells.",
    },
    { term: "Team", detail: "Small teams, normally two developers" },
  ],
  technology: [
    "C#",
    "Azure",
    "YAML pipelines",
    "SQL Server",
    "React",
    "React Native",
    "Angular",
    "Web Forms",
  ],
  lead: "Logistics UK is a trade association that represents and supports the UK logistics and freight sector. I design, build and maintain Vision, its platform for driver and fleet compliance, and other core products across the business.",
  story: [
    "Most of my time is project work, and I have delivered dozens of projects there: moving older systems onto newer ones, and building new products that bring new revenue to the business. As a full stack developer I work across all of it, from C# microservices and SQL Server to React websites, React Native apps and older Angular and Web Forms projects.",
  ],
  list: {
    heading: "Beyond the code",
    items: [
      {
        lead: "Introduced Dapper",
        text: " to the business, to replace manual mapping of data.",
      },
      {
        lead: "Scrum master",
        text: " in the second half of 2024, before the teams were reorganised for the licence check.",
      },
      {
        lead: "Mentor",
        text: " to new starters, and the author of new setup guides, such as how to run IIS locally.",
      },
    ],
  },
};

// The Logistics UK projects by year, newest first (spec section 6.1.3). The 2026 months are
// approximate, as the owner confirmed on 2026-11-18, and the page says so.
export const logisticsYears: Year[] = [
  {
    year: "2026",
    heading: "Five projects, several at once",
    aside: "Approximate months",
    projects: [
      {
        name: "PCN microservice",
        text: "A new Penalty Charge Notice microservice, moving from the old system to the new one, with AI added to help speed up claims.",
        note: "Three phases",
        months: { start: 1, end: 12, phases: 3 },
      },
      {
        name: "Restricted access",
        text: "Not everyone in the business needs access to Vision, so access is now restricted.",
        months: { start: 3, end: 4 },
      },
      {
        name: "White labelling",
        text: "Partners can sell Vision on Logistics UK’s behalf, and resellers can sell it under their own brand and manage their own accounts.",
        months: { start: 4, end: 6 },
      },
      {
        name: "Bulk imports",
        text: "Importing very large spreadsheets of data into three or four microservices. Some imports were upgraded, and some were new.",
        note: "More still to do",
        months: { start: 6, end: 9, ongoing: true },
      },
      {
        name: "Inspections migration",
        text: "Moving inspections and related features from the old systems to the new ones, in phases.",
        note: "Aiming to finish early 2027",
        months: { start: 9, end: 12, ongoing: true },
      },
    ],
  },
  {
    year: "2025",
    heading: "Two new products",
    aside: "Both in 2025",
    projects: [
      {
        name: "Licence check",
        text: "A new product that checks drivers’ licences.",
        note: "Five months or more, with hard deadlines",
      },
      {
        name: "Grey fleet check",
        text: "A new product for personal vehicles used for work, which must meet the company’s grey fleet policy. It checks the licence, the vehicle’s MOT, tax and specification, and, the biggest part, the driver’s insurance.",
        note: "Five months or more, with hard deadlines",
      },
    ],
  },
  {
    year: "2024",
    heading: "Two of the year’s projects",
    aside: "Among others",
    projects: [
      {
        name: "Unknown driver alert",
        text: "A new alert, added to the existing alert system, for when a vehicle is driven by someone who is not a driver of that company.",
        note: "Earlier in the year",
      },
      {
        name: "Asset management migration",
        text: "Moving asset management, including the fleet calendar for all assets, from the old platform to the new one. Teams were combined at the end of the year to finish it.",
        note: "About six months, second half of the year",
      },
    ],
  },
  {
    year: "earlier",
    heading: "Before 2024",
    aside: "In summary",
    projects: [
      {
        name: "A new brochureware site",
        text: "Built from scratch, on top of an older Web Forms project. It is public at vision.logistics.org.uk.",
        note: "2023",
      },
      {
        name: "Many other projects",
        text: "Many projects across Vision and other products, alongside the brochureware site.",
        note: "2023",
      },
    ],
  },
];
