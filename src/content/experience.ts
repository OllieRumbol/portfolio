import type { CareerBlock, Role } from "@/types/content";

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
