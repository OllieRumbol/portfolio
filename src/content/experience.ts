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
// LinkedIn profile (spec section 6.1.3a). Each text is rewritten from the old About page.
export const pageSuiteRoles: Role[] = [
  {
    title: "Junior Backend Developer",
    shortTitle: "Junior",
    start: "2020-06",
    end: "2021-05",
    text: "My first developer job after university. For the first month or two I worked on support tickets, which introduced me to a wide range of products: management portals, subscription services and the HTML5 PDF reader, which loaded a newspaper into the browser. Then came backend work: feed wrappers, sign-in integrations with third-party APIs, web endpoints and automations.",
  },
  {
    title: "Backend Developer",
    shortTitle: "Developer",
    start: "2021-06",
    end: "2021-12",
    text: "I took a bigger part in the sales process and helped lead it from the technical side: breaking down customer requirements, estimating, checking feasibility and working through the technical detail with major clients. I also had more say in how new features and products were built, and used it to push for higher code quality.",
  },
  {
    title: "Backend Technical Lead",
    shortTitle: "Tech lead",
    start: "2022-01",
    end: "2022-04",
    text: "I set the direction for our technology, to get the most value for the business. I made the case to the business for the latest versions of .NET, not only the .NET Framework: developers build faster, the code runs faster, it works more easily with AWS, and newer versions of C# bring better language features. We could not rewrite the old products, so I picked my battles: new work used the new technology. I built general solutions, not one-off ones. The best was a single sign-on gateway: developers could connect any third-party or custom sign-in to every PageSuite product in hours instead of days.",
  },
  {
    title: "Backend Team Lead",
    shortTitle: "Team lead",
    start: "2022-05",
    end: "2023-03",
    text: "After a long period of unstable leadership, I stepped back from coding to lead the backend team. I introduced retrospectives, technical discussions, backlog refinement, one-to-ones and better documentation. Once the backend team was working well, I also took on the platform team, which ran the AWS infrastructure, and the portal team, which was building a new management portal.",
  },
];

// PageSuite, one entry with four roles (spec section 6.1.3a), from the old About page.
// The quote is from Jonathon Wigmore's testimonial, word for word.
export const pageSuiteJob: Job = {
  anchor: "pagesuite",
  kicker: "Four roles",
  name: "PageSuite",
  facts: [
    {
      term: "Roles",
      detail: "Junior Backend Developer to Backend Team Lead",
    },
    { term: "Dates", detail: "June 2020 – March 2023" },
  ],
  technology: ["C#", ".NET", ".NET Framework", "AWS", "TypeScript"],
  lead: "PageSuite is a digital publishing company that works with publishers around the world. Its app and web products are used across the industry. My work there was always on the backend, and I grew from my first developer job to leading three teams.",
  story: [],
  quote: {
    text: "Ollie’s skill and determination is proven by his swift rise from a Junior Developer to a Team Lead, and his work only echoes the drive he has to succeed.",
    name: "Jonathon Wigmore",
    role: "Senior Account Manager",
    company: "PageSuite",
  },
};

// The industry year at AXA PPP, from the old About page. The owner confirmed on
// 2026-12-07 that the PACE front end was AngularJS.
export const axaJob: Job = {
  anchor: "axa",
  kicker: "Industry year",
  name: "AXA PPP",
  facts: [
    { term: "Role", detail: "Software Developer" },
    { term: "Dates", detail: "August 2018 – September 2019" },
    { term: "Grade", detail: "81% for the industry year" },
  ],
  technology: [
    ".NET MVC",
    "AngularJS",
    "jQuery",
    "MSTest",
    "SpecFlow",
    "Selenium",
  ],
  lead: "AXA PPP is a major private health insurer. When I was there, its systems ran mainly on Azure and .NET, and it had eight agile teams. I spent my university industry year there, on two of them.",
  story: [],
  list: {
    heading: "The teams",
    items: [
      {
        lead: "PACE:",
        text: " an in-house tool that recorded marketing consent across the business’s products. It had an AngularJS front end and a .NET API, with IBM MDM to match the records that belonged to the same person. I was one of two .NET developers. I worked on the front end and the back end, and on the fully automated BDD and unit tests.",
      },
      {
        lead: "PMA:",
        text: " the Provider Management Application, which managed information on providers, from small specialists to major private hospitals. It was built with .NET MVC and jQuery. Near the end of my year, I built a proof of concept showing how React could improve its performance and developer productivity.",
      },
    ],
  },
};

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
    "AngularJS",
    "Web Forms",
  ],
  lead: "Logistics UK is a trade association that represents and supports the UK logistics and freight sector. I design, build and maintain Vision, its platform for driver and fleet compliance, and other core products across the business.",
  story: [
    "I have delivered dozens of projects at Logistics UK. Some are new products that bring new revenue to the business; others move older systems onto newer ones. Teams are small, normally two developers, so I work across the whole stack: C# microservices and SQL Server, React websites and React Native apps, and older AngularJS and Web Forms projects.",
    "On every project I write the code myself, and I push for new ideas, better standards and more delivered. On the PCN microservice, that meant moving as much as we could from the old system to the new one, to give the PCN team the most value.",
  ],
  list: {
    heading: "Beyond the code",
    items: [
      {
        lead: "Introduced Dapper",
        text: " to the business: a simple data-mapping library that replaces hand-written mapping code. The team now uses it in almost every microservice.",
      },
      {
        lead: "Scrum master",
        text: " in the second half of 2024.",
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
        text: "A new Penalty Charge Notice microservice, moving from the old system to the new one. A third-party AI service now reads the first email about each PCN and adds it to the system, ready for the team. Before, taking on more clients meant hiring more people. Now the same team handles more work than ever.",
        note: "Three phases",
        months: { start: 1, end: 12, phases: 3 },
      },
      {
        name: "Restricted access",
        text: "Access to Vision is now limited to the people in the business who need it.",
        months: { start: 3, end: 4 },
      },
      {
        name: "White labelling",
        text: "A new way to sell Vision: partners sell it on Logistics UK’s behalf, and resellers sell it under their own brand and manage their own accounts.",
        months: { start: 4, end: 6 },
      },
      {
        name: "Bulk imports",
        text: "Importing very large spreadsheets of data into several microservices: upgrades to existing imports, and new ones.",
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
        note: "Five months or more. Released a day before its hard deadline.",
      },
      {
        name: "Grey fleet check",
        text: "A new product for personal vehicles used for work, which must meet the company’s grey fleet policy. It checks the licence, the vehicle’s MOT, tax and specification, and, the biggest part, the driver’s insurance.",
        note: "Five months or more. Released on time, to a hard deadline.",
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
        name: "A new marketing site for Vision",
        text: "Built from scratch, but it had to sit on top of an older Web Forms project. It is public at vision.logistics.org.uk.",
        note: "2023",
      },
      {
        name: "Many other projects",
        text: "Many projects across Vision and other products, alongside the marketing site.",
        note: "2023",
      },
    ],
  },
];
