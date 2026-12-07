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

// A row of an employer's facts card, such as "Where" and "Mostly remote.".
export type Fact = { term: string; detail: string };

// A list item that starts in bold, such as "Introduced Dapper" and the rest of its line.
export type Highlight = { lead: string; text: string };

// An employer's section of the Experience page. The anchor is the same as its CareerBlock.
export type Job = {
  anchor: string;
  kicker: string;
  name: string;
  facts: Fact[];
  technology: string[];
  lead: string;
  story: string[];
  // "Beyond the code", or the teams at AXA PPP.
  list?: { heading: string; items: Highlight[] };
  // A line from a testimonial, under the story.
  quote?: Quote;
};

// Words from a testimonial, exactly as in testimonials.ts, with who said them.
export type Quote = {
  text: string;
  name: string;
  role: string;
  company: string;
};

// One year of the degree, with its mark in per cent. The industry year is a placement.
export type Grade = {
  year: string;
  mark: number;
  modules: string[];
  placement?: boolean;
};

export type Degree = { title: string; about: string; grades: Grade[] };

export type School = { name: string; about: string; results: Highlight[] };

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

// A featured project's card on the home page. Its tags are shorter than the case study's
// technology list, as in d-modern-v3.html.
export type ProjectCard = {
  // The project, and so its drawing.
  id: "jwt" | "draughts" | "picktime";
  name: string;
  text: string;
  tags: string[];
  // What to do to play the drawing, shown until it plays.
  hint: string;
  // What the drawing shows, for a reader who cannot see it.
  drawingLabel: string;
};

// A square of the draughts board: x from 0 (left) to 7, y from 0 (top) to 7.
export type Square = { x: number; y: number };

// A position and one capture in it. Light plays up the board (spec section 6.1.5).
export type DraughtsPosition = {
  light: Square[];
  dark: Square[];
  move: { from: Square; over: Square; to: Square };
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

// A step of the way of working, in the home page's Claude teaser.
export type WorkStep = { name: string; note: string };

export type PullRequestCommit = { message: string; note: string };

// A real, public, merged pull request, shown in the Claude teaser as evidence of the way
// of working.
export type PullRequestCard = {
  repository: string;
  number: number;
  title: string;
  branch: string;
  commits: PullRequestCommit[];
  footnote: string;
  label: string;
};

// The home page's Claude teaser, from the .split section of d-modern-v3.html.
export type ClaudeTeaserContent = {
  kicker: string;
  heading: string;
  about: string;
  steps: WorkStep[];
  // The line in the note box until the reader chooses a step.
  prompt: string;
  more: Link;
  pullRequest: PullRequestCard;
};

export type Testimonial = {
  name: string;
  role: string;
  company: string;
  paragraphs: string[];
  pullQuote: string;
};
