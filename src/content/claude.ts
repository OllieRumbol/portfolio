// How the owner works with Claude (spec section 6.1.6). T12 adds the home page teaser, from
// the .split section of d-modern-v3.html. T17 adds the Claude page's top, its loop and the
// setup parts, from claude.html. T18 adds the counted results and the "Last updated" date.
// T18b adds the project safety rules, design rules, session limits and GitHub policy.
import type { ClaudeTeaserContent, SetupPart, WorkStep } from "@/types/content";

export const claudeTeaser: ClaudeTeaserContent = {
  kicker: "How I work with Claude",
  heading: "Agreed in writing before any code",
  about:
    "Every project follows the same steps. Nothing starts until the step before it is approved, and what goes wrong changes the setup for the next project.",
  steps: [
    {
      name: "Specification",
      note: "What we are building, and why. Agreed before any design.",
    },
    { name: "Plan", note: "How we build it, and why that way." },
    { name: "Tasks", note: "Small steps. One task, one pull request." },
    {
      name: "Review",
      note: "Three reviews. Two come from agents that never see the conversation.",
    },
    {
      name: "Retrospective",
      note: "What went wrong changes the setup for the next project.",
    },
  ],
  prompt: "Hover over a step, or tap it, to see what it decides.",
  more: { label: "Read the decisions and the reasons", href: "/claude/" },
  // Draughts Game Function pull request #34, checked on GitHub on 2026-12-04. Its title
  // is the real one, with the task id that d-modern-v3.html leaves out.
  pullRequest: {
    repository: "DraughtsGameFunction",
    number: 34,
    title: "T16: Add ComputerPlayer and the search settings",
    branch: "task/t16-computer-player",
    commits: [
      {
        message: "Add ComputerPlayer and the search settings (T16)",
        note: "The task, built to its agreed criteria",
      },
      {
        message: "Fix the T16 review findings",
        note: "Independent reviews, then one round of fixes",
      },
      {
        message: "Tick T16",
        note: "Ticked only when every criterion is true",
      },
    ],
    footnote:
      "A real pull request from my Draughts Game function. One task, one pull request.",
    label: "A real pull request from the Draughts Game function",
  },
};

// The Claude page. Each fact about the setup was checked against the owner's setup
// repository on 2026-12-08, and counted again with the results on 2026-12-09: its git
// history, settings.json and the files themselves. The counts that the portfolio
// retrospective changed were counted again on 2026-12-16.

// The top of the page: a reader who stops here understands the approach (spec section
// 6.1.6, item 1). The summary is under 100 words (spec section 6.2). Its counts are the
// results' counts, and a test keeps them equal (owner's wording, 2026-12-09).
export const claudeHead = {
  heading: "How I work with Claude",
  summary:
    "Claude Code writes the code. I decide what it builds, how it builds it, and when it is done. Every project goes through the same six steps, and nothing starts until I approve the step before it. On my last project, that meant 23 tasks, 35 pull requests and 182 review findings, every one recorded with its outcome. After each project, what went wrong becomes a change to the setup.",
  // The setup repository's first commit, the commits after it, and the retrospective commits,
  // counted again on 2026-12-16. The Picktime retrospective is two commits on one day.
  // "Last updated" changes only when the Claude content changes (spec section 6.1.6, item 4).
  facts: [
    { term: "Setup started", detail: "14 October 2026" },
    { term: "Changes since", detail: "32" },
    { term: "Retrospectives", detail: "8, across 6 projects" },
    { term: "Last updated", detail: "16 December 2026" },
  ],
};

// The way of working, drawn as one loop (.cl-loop in claude.html).
export const workLoop: {
  label: string;
  setup: { name: string; text: string };
  steps: (WorkStep & { reviewers?: string[] })[];
  closing: { lead: string; text: string };
} = {
  label: "The way of working",
  setup: {
    name: "The setup",
    text: "CLAUDE.md, 3 rules, 4 skills, 2 agents, 2 hooks and 3 templates",
  },
  steps: [
    {
      name: "Specification",
      note: "What we are building, and why. Approved before any design.",
    },
    {
      name: "Plan",
      note: "How we build it, and why that way. Approved before tasks.",
    },
    {
      name: "Tasks",
      note: "Small steps, each with a clear definition of done.",
    },
    {
      name: "Build",
      note: "One task, one branch, tests written with the code.",
    },
    {
      name: "Review",
      note: "Three reviews. Two come from agents that never see the conversation.",
      reviewers: ["task-reviewer", "/code-review", "design-reviewer"],
    },
    {
      name: "Retrospective",
      note: "What went wrong more than once changes the setup.",
    },
  ],
  closing: {
    lead: "Then the loop closes.",
    text: "The retrospective changes the setup that the next project starts with.",
  },
};

export const setupIntro = {
  heading: "The setup, part by part",
  text: "Each part is a decision, with the reason for it. The quotes are short extracts from the real files.",
};

// Every part of the setup, each as a decision with its reason (spec section 6.1.6). The
// templates are part of the planning skills. Each extract is word for word from the file
// it names, and stays `approved: false` until the owner approves it (spec section 6.1.6,
// item 6; plan section 3.7, step 4). The owner approved all ten on 2026-12-15.
export const setupParts: SetupPart[] = [
  {
    title: "Global instructions",
    meta: "CLAUDE.md, 275 lines",
    decision:
      "One short file of standards. Anything for one technology moves out to its own rule.",
    reason:
      "It is read at the start of every session, so every line has to earn its place. It started at 334 lines and is 275 today, after a trim that moved detail out without losing a rule.",
    drawing: "trim",
    extract: {
      text: "Do not write production code for non-trivial work until the requirements, design and tasks are reviewed and approved.",
      source: "CLAUDE.md",
      approved: true,
    },
  },
  {
    title: "Project safety rules",
    meta: "In each project’s own CLAUDE.md",
    decision:
      "Each project adds its own safety rules, and the task skill reads them before any work starts.",
    reason:
      "Some projects touch real systems. Picktime Automation makes real bookings, so its tests call a stub, and Claude never sends a request to the real service.",
    drawing: "safety",
    extract: {
      text: "Booking requests are real.",
      source: "Picktime Automation, CLAUDE.md",
      approved: true,
    },
  },
  {
    title: "Rules for each technology",
    meta: "3 rules, 534 lines",
    decision: "A rule loads only when Claude works on the files it covers.",
    reason:
      "The C# standards stay out of the way while I work on a React page, and the reverse. Choose a file to see which rule loads.",
    drawing: "rules",
  },
  {
    title: "Planning skills",
    meta: "planning-docs and review-plan",
    decision:
      "Specification, plan and tasks are written from fixed templates, and approved in that order, before any code.",
    reason:
      "Agreeing what and how first costs less than rework. A separate review reads all three together, and looks for gaps and contradictions before the first task starts.",
    drawing: "flow-planning",
    extract: {
      text: "Your job is to find what will go wrong during coding if the documents are approved as they are.",
      source: "review-plan",
      approved: true,
    },
  },
  {
    title: "Design rules",
    meta: "In CLAUDE.md and react.md",
    decision:
      "No page is built until its design is approved as a saved file, at phone and desktop width.",
    reason:
      "In an early test, a review of the rendered page still found a phone bug and content that differed from what I wrote. So every design shows the phone width and its menu, and every page uses my real content exactly. Anything missing stays visible.",
    drawing: "frames",
    extract: {
      text: "Do not invent or reword what a page says",
      source: "CLAUDE.md",
      approved: true,
    },
  },
  {
    title: "Task skill",
    meta: "do-task, added 20 October 2026",
    origin: "From the Picktime retrospective",
    decision:
      "One task at a time, on its own branch, with its own pull request.",
    reason:
      "Each change is small enough to review properly, and the pull request records the evidence: tests, reviews and every finding with its outcome.",
    drawing: "flow-task",
    extract: {
      text: "Calling this skill is the explicit request to commit and push. Do not merge.",
      source: "do-task",
      approved: true,
    },
  },
  {
    title: "Session limits",
    meta: "Compacts at 300K, and /clear after each task",
    decision:
      "Each task starts in a clean session, and a long session is compacted early.",
    reason:
      "Every call re-reads the whole conversation. The task’s state is in the task list and the pull request, so nothing is lost when I clear it. The report after each task reminds me to clear the session once it is merged.",
    drawing: "meter",
    extract: {
      text: "Every call re-reads the whole conversation",
      source: "CLAUDE.md",
      approved: true,
    },
  },
  {
    title: "Reviewers",
    meta: "2 agents and /code-review",
    decision:
      "Each task that changes behaviour is checked by a review agent that never sees the working conversation.",
    reason:
      "A reviewer that has followed the reasoning tends to accept it. A fresh one sees only the result, so it judges the work and not the story. A code review then looks for bugs, and a design review checks each page that changed.",
    drawing: "sees",
  },
  {
    title: "Hooks",
    meta: "2 hooks: a build check and a git guard",
    decision:
      "Claude cannot finish a turn while C# code it changed does not build.",
    reason:
      "A broken build is caught in the same turn, not later in CI. The hook builds only my own repositories, because a build can run commands from the project files. A second hook blocks a git command that could drop uncommitted work.",
    drawing: "terminal",
    extract: {
      text: "Stop hook: do not end a turn with C# code that does not build.",
      source: "dotnet_build_check.py",
      approved: true,
    },
  },
  {
    title: "GitHub policy",
    meta: "github.md, and a ruleset on each public repository with CI",
    decision:
      "Every change reaches the main branch through a pull request, and only after its required checks pass.",
    reason:
      "A ruleset enforces it with no bypass, so it holds for me too. Merged branches are deleted. Dependabot keeps packages and actions up to date, and I review and merge each update myself, because a merge can deploy.",
    drawing: "checks",
    extract: {
      text: "Every change reaches the default branch through a pull request.",
      source: "github.md",
      approved: true,
    },
  },
  {
    title: "Retrospectives",
    meta: "retrospective skill",
    decision:
      "After every project, the setup changes from evidence, not from memory.",
    reason:
      "A script reads the session history for corrections and interruptions. A change is proposed only for a problem that happened twice, or once at a high cost, and I approve each one.",
    drawing: "retros",
    extract: {
      text: "A lesson only helps if it changes something Claude reads next time.",
      source: "retrospective",
      approved: true,
    },
  },
  {
    title: "Plugins",
    meta: "8 enabled, and 1 in React projects",
    decision:
      "A few plugins that bring in first-party knowledge, so Claude checks a source instead of guessing.",
    reason:
      "I work mostly in .NET, with React and TypeScript. So I chose plugins that give Claude real documentation and .NET guidance, and help it understand error messages.",
    drawing: "plugins",
  },
  {
    title: "Cost rule",
    meta: "In CLAUDE.md",
    decision:
      "Everything runs inside free tiers where it can. Any cost needs my approval first.",
    reason:
      "Each Azure project has a budget alert on its resource group, and its plan lists every resource with its free allowance and expected use.",
    drawing: "budgets",
    extract: {
      text: "Do not add a paid service, or upgrade a plan, without explicit approval.",
      source: "CLAUDE.md",
      approved: true,
    },
  },
];

// What each part's drawing shows (.cl-show in claude.html).
export const setupDrawings = {
  // CLAUDE.md's length at the first commit and today.
  trim: [
    { when: "14 October", lines: 334 },
    { when: "Today", lines: 275 },
  ],
  // Each rule names the files it loads for: react.md loads for package.json too.
  rules: {
    label: "Choose a file",
    loads: "loads",
    files: [
      { name: "Booking.cs", rule: "csharp.md" },
      { name: "Board.tsx", rule: "react.md" },
      { name: "ci.yml", rule: "github.md" },
      { name: "package.json", rule: "react.md" },
    ],
    rules: ["csharp.md", "react.md", "github.md"],
  },
  "flow-planning": ["spec.md", "plan.md", "tasks.md", "review-plan"],
  // Draughts Game Function pull request #34, as in the home page's teaser.
  "flow-task": ["task/t16-computer-player", "Pull request 34", "Merged"],
  sees: {
    yes: {
      name: "Sees",
      text: "The diff, the task, the specification and the plan",
    },
    no: {
      name: "Never sees",
      text: "The conversation that wrote the code",
    },
  },
  // From the Picktime Automation CLAUDE.md: its tests use stub handlers at this address.
  safety: {
    yes: {
      name: "Allowed",
      text: "Tests with stub handlers, at picktime.invalid",
    },
    no: { name: "Never", text: "A request to the real Picktime API" },
  },
  // A design is approved at both widths before any code. The tag is an example of the
  // agreed form for missing content, not missing content, so the release check (test 19)
  // allows exactly this one in this file.
  frames: {
    widths: ["375 px", "1280 px"],
    approved: "Approved",
    caption: "Example of missing content",
    missing: "[PLACEHOLDER: what is missing]",
  },
  // autoCompactWindow in settings.json, in a 1M context window.
  meter: {
    label: "A session is compacted at 300K of its 1M context",
    compactsAt: 300_000,
    contextWindow: 1_000_000,
    scale: ["0", "300K", "1M"],
    flow: ["Task merged", "/clear", "Next task, clean"],
  },
  // An example, not a log: CS0103 is the compiler's real error for an unknown name.
  terminal: {
    caption: "Example of a blocked turn",
    lines: [
      { text: "> Turn ending. C# files changed.", kind: "plain" },
      { text: "> dotnet build", kind: "plain" },
      {
        text: "  error CS0103: The name 'board' does not exist in the current context",
        kind: "error",
      },
      { text: "> Turn blocked. Errors passed back to Claude.", kind: "plain" },
      { text: "> Fixed. Build succeeded. Turn ends.", kind: "ok" },
    ],
  },
  // The required checks in this site's ruleset for its main branch, which has no bypass.
  checks: {
    caption: "This site’s pull requests into main",
    checks: ["checks", "e2e", "release-check", "lighthouse"],
    merge: "Merge",
    bypass: "bypass: none",
  },
  // The retrospective commits in the setup repository.
  retros: [
    { project: "Picktime Automation", when: "20 Oct" },
    { project: "JWT Validator library", when: "25 Oct" },
    { project: "JWT Validator site, phases 1 to 3", when: "28 Oct to 4 Nov" },
    { project: "Draughts Game Function", when: "13 Nov" },
    { project: "Draughts Game web app", when: "28 Nov" },
    { project: "Portfolio", when: "16 Dec" },
  ],
  // enabledPlugins in settings.json.
  plugins: [
    "microsoft-docs",
    "context7",
    "dotnet",
    "dotnet-test",
    "dotnet-aspnetcore",
    "typescript-lsp",
    "security-guidance",
    "eli5",
  ],
  // Enabled at local scope in React projects only, by react.md.
  reactOnlyPlugin: "frontend-design, React projects only",
  // From the Picktime Automation and Draughts Game Function plans.
  budgets: [
    { project: "Picktime Automation", text: "Email alert at £1 a month" },
    {
      project: "Draughts Game Function",
      text: "Email at £1. At £3, the app stops itself.",
    },
  ],
} as const;

// The results from the Draughts Game Function (spec section 6.1.6, item 3), from .cl-stats
// in claude.html. Counted on 2026-12-09 with the method in plan section 3.4, from its
// repository and its pull requests merged since 2026-10-01. The pull request for T18 shows
// each count and the command that produced it.
export const results: {
  heading: string;
  text: string;
  stats: {
    count: number;
    label: string;
    // The review findings: how many were fixed, and how many declined with a reason.
    split?: {
      fixed: number;
      declined: number;
      fixedLabel: string;
      declinedLabel: string;
    };
  }[];
  counted: string;
} = {
  heading: "Results from one project",
  text: "The Draughts Game Function was built entirely this way. These numbers show control and quality, not speed.",
  stats: [
    // Ticked tasks in docs/tasks.md.
    { count: 23, label: "tasks, each with a clear definition of done" },
    // Merged pull requests. No commit on master's first-parent history skips one.
    {
      count: 35,
      label:
        "pull requests. Not one commit pushed straight to the main branch.",
    },
    // The "passed" count in the last merged pull request, #44.
    { count: 253, label: "tests passing at the last merge" },
    // The rows of the "Finding" and "Outcome" tables under each "Reviews" heading.
    {
      count: 182,
      label: "review findings, every one recorded with its outcome",
      split: {
        fixed: 116,
        declined: 66,
        fixedLabel: "fixed",
        declinedLabel: "declined, each with a reason",
      },
    },
    // The rows of the "Mutation probes" tables.
    {
      count: 16,
      label:
        "mutation probes: a rule broken on purpose, to prove its test fails",
    },
  ],
  counted:
    "Counted from the project’s repository and its pull requests on 9 December 2026. The work from 2021 and 2022, before this way of working, is left out.",
};

// The closing statement (spec section 6.1.6, "Pace").
export const pace = {
  text: "With an approved specification, building is not the slow part. So I spend my time getting the specification right.",
  note: "Why I do not measure speed",
};
