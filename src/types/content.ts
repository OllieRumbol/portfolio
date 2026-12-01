// The content types (plan section 3.3). Components read only these, so the content
// can change without code changes.

export type Link = { label: string; href: string };

export type Place =
  | "Logistics UK"
  | "PageSuite"
  | "AXA PPP"
  | "University of Kent"
  | "JWT Validator"
  | "Draughts Game"
  | "Picktime Automation"
  | "Portfolio"
  | "Tree Calculator"
  | "Dynamic Vue Modal";

export type Skill = {
  name: string;
  group:
    | "Languages"
    | "Libraries and frameworks"
    | "Automated testing"
    | "Cloud and deployment"
    | "Data and architecture"
    | "Tools";
  // Empty: shown dashed, not clickable, as in the skill map in experience.html.
  usedAt: Place[];
};

export type Month =
  `${number}-${"01" | "02" | "03" | "04" | "05" | "06" | "07" | "08" | "09" | "10" | "11" | "12"}`;

export type CareerBlock = {
  title: string;
  place: string;
  start: Month;
  end: Month | "now";
  kind: "work" | "study" | "now";
  anchor: string;
};

export type Role = {
  title: string;
  shortTitle: string;
  start: Month;
  end: Month;
  text: string;
};

export type YearProject = {
  name: string;
  text: string;
  note?: string;
  // The 2026 chart only. The months are approximate.
  months?: { start: number; end: number; ongoing?: boolean; phases?: number };
};

export type Year = {
  year: "2026" | "2025" | "2024" | "earlier";
  heading: string;
  aside: string;
  projects: YearProject[];
};

export type CaseStudy = {
  id: "jwt" | "draughts" | "picktime" | "portfolio";
  name: string;
  kicker: string;
  summary: string;
  problem: string;
  // The Draughts sentence about the owner's grandad (spec section 6.1.5).
  note?: string;
  // "How it's built": two parts and the two lanes between them.
  parts: [Part, Part];
  lanes: { request: string; response: string };
  also?: string;
  // Up to four numbers (spec section 6.1.5, item 2).
  results: Stat[];
  countedOn: string;
  technology: string[];
  links: Link[];
  drawing: "jwt" | "draughts" | "picktime" | "portfolio";
};

export type Part = {
  title: string;
  text: string;
  tags: string[];
  where?: string;
  inner?: { title: string; text?: string; steps?: string[] };
};

export type Stat = { value: string; label: string };

export type SetupPart = {
  title: string;
  meta: string;
  origin?: string;
  decision: string;
  reason: string;
  drawing?:
    | "trim"
    | "rules"
    | "flow-planning"
    | "flow-task"
    | "sees"
    | "terminal"
    | "retros"
    | "plugins"
    | "budgets";
  // Spec section 6.1.6, item 6.
  extract?: { text: string; source: string; approved: boolean };
};

export type Testimonial = {
  name: string;
  role: string;
  company: string;
  paragraphs: string[];
  pullQuote: string;
};
