import type {
  CaseStudy,
  DraughtsPosition,
  EarlierProject,
  ProjectCard,
} from "@/types/content";

// The line under the Projects page title, from projects-v3.html.
export const projectsIntro =
  "Four projects I specified, built, tested and shipped on my own, and two from earlier on. Each one starts with the problem, then shows how it is built.";

// The featured projects' case studies on the Projects page, in the order of spec section
// 6.1.5. The wording starts from projects-v3.html. The facts come from each project's own
// repository, and the numbers were counted again on the date each one gives. T16 adds the
// Picktime Automation and Portfolio case studies.
export const caseStudies: CaseStudy[] = [
  {
    id: "jwt",
    name: "JWT Validator",
    kicker: "NuGet library and documentation site",
    summary:
      "Validate a JWT in C# in a few readable lines, without learning Microsoft's IdentityModel types first.",
    // The two types are the first two the library's README says it hides.
    problem:
      "After an OpenID Connect sign-in, an application must check the ID token before it trusts it. Microsoft's own types for this, such as `TokenValidationParameters` and `JwtSecurityTokenHandler`, are powerful but hard to use correctly, and I kept seeing developers struggle with them.",
    parts: [
      {
        title: "Your application",
        text: "Receives a token, for example an ID token after an OpenID Connect sign-in, and asks the library whether to trust it.",
        tags: [".NET 10", "NuGet"],
        where: "`dotnet add package JWTValidator`",
      },
      {
        title: "JWT Validator",
        text: "An options builder sets what to check, and the validator checks the token and returns its claims as a dictionary.",
        tags: ["C#", "IdentityModel 8", "MSTest"],
        inner: {
          title: "The checks",
          text: "The signing key comes from a secret, or from the provider's OpenID configuration.",
          steps: ["Signature", "Issuer", "Audience", "Expiry"],
        },
      },
    ],
    lanes: { request: "token and options", response: "valid, and the claims" },
    also: {
      lead: "Also: the documentation site.",
      text: " React, TypeScript and Vite. Every C# example on it is a real program that the pipeline compiles, so an example cannot go out of date.",
    },
    // Downloads: the nuget.org search API. Versions: the versions nuget.org lists (1.0.0
    // and 2.0.0-beta.1 are unlisted). Test methods: [TestMethod] in JWTValidatorTests on
    // main. Tasks: the ticked tasks in each repository's docs/tasks.md.
    results: [
      { value: "3,380", label: "downloads of the package on NuGet" },
      { value: "4", label: "versions listed on NuGet" },
      { value: "38", label: "test methods in the library" },
      {
        value: "52",
        label: "planned tasks completed: 18 for the library, 34 for the site",
      },
    ],
    countedOn:
      "Downloads from nuget.org, and the rest counted from the repositories, on 7 December 2026.",
    technology: [
      "C#",
      ".NET 10",
      "MSTest",
      "GitHub Actions",
      "React",
      "TypeScript",
      "Vite",
    ],
    links: [
      {
        label: "NuGet package",
        href: "https://www.nuget.org/packages/JWTValidator/",
      },
      {
        label: "Documentation site",
        href: "https://ollierumbol.github.io/JWTValidator",
      },
      {
        label: "Library code",
        href: "https://github.com/OllieRumbol/ID_Token-JWT_Validator",
      },
      {
        label: "Site code",
        href: "https://github.com/OllieRumbol/JWTValidator",
      },
    ],
    drawing: {
      name: "jwt",
      label:
        "A token passes the library's four checks: WithSigningKeyFromSecret, WithIssuer, WithAudience and WithExpiryDate.",
      caption: "The four checks pass in turn",
    },
  },
  {
    id: "draughts",
    name: "Draughts Game",
    kicker: "Web app and Azure Function",
    summary:
      "Play draughts against another person on the same device, or against the computer at three levels.",
    // Spec section 6.1.5: one sentence, and a link to the About page, which holds the
    // tribute. The game keeps the #/about address in its rebuild (its spec section 6.1.10, item 2).
    note: {
      text: "I built this game in memory of my grandad, using the house rules we played together.",
      link: {
        label: "Read about him on the game's About page",
        href: "https://ollierumbol.github.io/draughtsgame/#/about",
      },
    },
    problem:
      "Those rules are not standard English draughts: captures are optional, and a man cannot capture a king. So no ready-made engine would play them, and the computer opponent had to be written for these rules.",
    parts: [
      {
        title: "Web app",
        text: "Draws the board, checks every move against the house rules, and saves the game in the browser.",
        tags: ["React", "TypeScript", "Vite"],
        where: "Hosted on GitHub Pages",
      },
      {
        title: "Azure Function",
        text: "Plays as the computer, and tells the web app where a player can move.",
        tags: ["C#", ".NET 10", "Flex Consumption"],
        // The levels and the time limit, from the DraughtsGameFunction README.
        inner: {
          title: "The search",
          text: "Easy plays a random move, but takes a capture when it can. Normal and Hard look ahead, deeper each time, until they reach their limit, then play the best move found.",
          tags: ["Alpha-beta", "Iterative deepening", "Transposition table"],
          timeLimit: { label: "Hard thinks", value: "up to 1,000 ms" },
        },
      },
    ],
    lanes: { request: "board and level", response: "the move" },
    // From the DraughtsGameFunction repository: the self-play runs in pull request 41, and
    // the .NET 6 and .NET 10 times in its spec section 2.5 (388 ms and 118 ms at depth 5).
    // A draw counts as half a win, so 84 wins and 16 draws score 92%.
    results: [
      {
        value: "96.2%",
        label: "scored by Hard against Normal, over 200 games",
      },
      { value: "100%", label: "scored by Normal against Easy, over 200 games" },
      {
        value: "92%",
        label: "scored by the new Hard against the old one, over 100 games",
      },
      {
        value: "3×",
        label: "faster search after moving from .NET 6 to .NET 10",
      },
    ],
    countedOn:
      "From the function's self-play tool, on 13 November 2026. The 3× comes from its specification, measured on 4 November 2026 on the same machine at the same depth.",
    technology: [
      "C#",
      ".NET 10",
      "Azure Functions",
      "React",
      "TypeScript",
      "GitHub Actions",
    ],
    links: [
      {
        label: "Play the game",
        href: "https://ollierumbol.github.io/draughtsgame",
      },
      {
        label: "Function code",
        href: "https://github.com/OllieRumbol/DraughtsGameFunction",
      },
      {
        label: "Web app code",
        href: "https://github.com/OllieRumbol/draughtsgame",
      },
    ],
    drawing: {
      name: "draughts",
      label:
        "A light man jumps a dark man and takes it, a legal capture under the house rules.",
      caption: "A legal capture under the house rules",
    },
  },
  {
    id: "picktime",
    name: "Picktime Automation",
    kicker: "Timer-triggered Azure Function",
    summary:
      "Books my archery club's indoor targets the moment they open, so I never book by hand.",
    problem:
      "The club books its indoor targets on Picktime, where each slot opens exactly 7 days ahead, at midnight, and is first come, first served. Booking by hand meant being awake at midnight three times a week, from October to March.",
    // From the PicktimeAutomation README and plan: the schedule, the season, the order of
    // the bookings, and the retry rule for a booking (its plan section 4.1).
    parts: [
      {
        title: "Azure Function",
        text: "A timer starts it at 00:05 London time on Tuesday, Thursday and Friday, in the indoor season.",
        tags: ["C#", ".NET 10", "Timer trigger", "Application Insights"],
        inner: {
          title: "Each run",
          steps: [
            "Read the free slots, 7 days ahead",
            "Book 17:00, 18:00 and 19:00, in order",
            "Where 2b is taken, book 3a",
            "Log what was booked",
          ],
        },
      },
      {
        title: "Picktime",
        text: "The club's booking system, where each slot opens exactly 7 days ahead, at midnight.",
        tags: ["External API"],
        where:
          "A booking is never resent blindly, because it is not safe to repeat.",
      },
    ],
    lanes: { request: "slots, then bookings", response: "the result" },
    // Test methods: [TestMethod] in the repository on master. Tasks: the ticked tasks in
    // its docs/tasks.md, 25 of 25.
    results: [
      {
        value: "00:05",
        label: "every Tuesday, Thursday and Friday, October to March",
      },
      { value: "107", label: "test methods" },
      { value: "25", label: "planned tasks completed" },
      { value: "£0", label: "a month to run, inside the Azure free grant" },
    ],
    countedOn:
      "Counted from the repository on 8 December 2026. [PLACEHOLDER: check the £0 against the Azure bill before release]",
    technology: [
      "C#",
      ".NET 10",
      "Azure Functions",
      "Application Insights",
      "MSTest",
      "GitHub Actions",
    ],
    links: [
      {
        label: "Code on GitHub",
        href: "https://github.com/OllieRumbol/PicktimeAutomation",
      },
    ],
    drawing: {
      name: "picktime",
      label:
        "At 00:05 London time it books target 2b at 17:00, 18:00 and 19:00, seven days ahead. At 18:00, where 2b is taken, it books 3a.",
      caption: "Where 2b is taken, 3a is booked",
    },
  },
  {
    id: "portfolio",
    name: "Portfolio",
    kicker: "This site",
    summary: "The site you are reading, rebuilt from a written specification.",
    problem:
      "[PLACEHOLDER: why the old portfolio needed replacing, in one or two sentences]",
    // From .github/workflows in this repository and the branch rules on GitHub: the checks
    // job, the e2e job with its axe checks, and the Lighthouse job.
    parts: [
      {
        title: "GitHub",
        text: "Every change reaches `main` through a pull request, and cannot merge until its checks pass.",
        tags: ["React Router", "TypeScript", "GitHub Actions"],
        inner: {
          title: "Every pull request",
          steps: ["Build", "Tests", "Accessibility check", "Performance check"],
        },
      },
      {
        title: "GitHub Pages",
        text: "Serves the site as static files, with no server, no database and no cost.",
        tags: ["Static site", "Free"],
        where: "Deploys without a personal access token.",
      },
    ],
    lanes: { request: "on merge to main", response: "the live site" },
    results: [],
    countedOn:
      "[PLACEHOLDER: the Portfolio result, written when the site is released]",
    technology: [
      "React",
      "React Router",
      "TypeScript",
      "Vite",
      "Playwright",
      "GitHub Pages",
      "GitHub Actions",
    ],
    links: [
      {
        label: "Code on GitHub",
        href: "https://github.com/OllieRumbol/portfolio",
      },
    ],
    drawing: {
      name: "portfolio",
      label:
        "The site's own process: the specification, plan and tasks are approved, and the build is in progress. The release is still to come.",
      caption: "Where this site is in its own process",
    },
  },
];

// The line under "Earlier projects", from projects-v3.html.
export const earlierIntro =
  "Two smaller projects from before I worked this way.";

// The smaller entries, in the order of spec section 6.1.5. The wording starts from
// projects-v3.html. The facts were checked against each repository on 8 December 2026:
// TreeCalculator on master (.NET Core 3.1, MSTest), and Dynamic-Vue (dynamic.js).
export const earlierProjects: EarlierProject[] = [
  {
    name: "Tree Calculator",
    // Non-breaking spaces keep the sum "5 + 3 × 4" on one line (design review of T16).
    text: "Solves an equation by turning it into a tree, then solving the tree from the bottom up. It follows BIDMAS, so 5 + 3 × 4 gives 17, not 32.",
    tags: ["C#", ".NET Core", "MSTest"],
    links: [
      {
        label: "Code on GitHub",
        href: "https://github.com/OllieRumbol/TreeCalculator",
      },
    ],
    drawing: {
      name: "tree",
      label:
        "The equation (3 + 4) × 2 as a tree. The tree is solved from the bottom up: 3 + 4 gives 7, then 7 × 2 gives 14.",
    },
  },
  {
    name: "Dynamic Vue Modal",
    text: "Adds a login modal to an old page with one script tag, without touching the page's own code. It loads Vue only when the modal is needed, and removes it again when the modal closes.",
    tags: ["JavaScript", "Vue", "[PLACEHOLDER: AWS S3, or no third tag]"],
    links: [
      {
        label: "Code on GitHub",
        href: "https://github.com/OllieRumbol/Dynamic-Vue",
      },
    ],
    drawing: {
      name: "vue-modal",
      label:
        "An old page stays as it is. A script loads Vue, and a login modal opens over the page.",
    },
  },
];

// The Portfolio drawing: where this site is in its own process. A stage before `current`
// is done, and a stage after it is still to come. The dates are when each document was
// approved: the specification's first commit, marked approved, and the plan's status line,
// which also gives the tasks' approval. Move `current` on as the site moves on.
export const portfolioDrawing = {
  stages: [
    { name: "Specification", note: "Approved 13 Nov" },
    { name: "Plan", note: "Approved 18 Nov" },
    { name: "Tasks", note: "Approved 19 Nov" },
    { name: "Build", note: "In progress" },
    { name: "Release", note: "" },
  ],
  current: "Build",
};

// The line above the home page's project cards, from d-modern-v3.html.
export const projectsInvite =
  "Three things I built. Hover over one, or tap it.";

// The three featured projects on the home page, in the order of spec section 6.1.5. The
// texts and tags come from d-modern-v3.html. T15 adds the case studies to this file.
export const projectCards: ProjectCard[] = [
  {
    id: "jwt",
    name: "JWT Validator",
    text: "A NuGet library that simplifies the validation and handling of JWTs in C#.",
    tags: ["C#", ".NET", "NuGet"],
    hint: "Hover to validate",
    drawingLabel:
      "A token passes the library's four checks: WithSigningKeyFromSecret, WithIssuer, WithAudience and WithExpiryDate.",
  },
  {
    id: "draughts",
    name: "Draughts Game",
    text: "Play against another person or the computer. An Azure Function chooses the computer's move.",
    tags: ["React", "C#", "Azure Functions"],
    hint: "Hover to see a capture",
    drawingLabel: "A light piece jumps a dark piece and takes it.",
  },
  {
    id: "picktime",
    name: "Picktime Automation",
    text: "Books my archery club's indoor targets the moment they open, so I never book by hand.",
    tags: ["C#", ".NET 10", "Azure Functions"],
    hint: "Hover to run it",
    drawingLabel:
      "At 00:05 London time it books target 2b at 17:00, 18:00 and 19:00, seven days ahead. At 18:00, where 2b is taken, it books 3a.",
  },
];

// The JWT Validator drawing: a real token and the library's four checks, by their method
// names in the JWTValidator builder. The token is signed with HS256 and a made-up key, which
// only its test holds, and it expires at the end of 2099. So each check is true (spec section
// 6.5, item 6).
export const jwtDrawing = {
  token: {
    // A base64url token, not words.
    // cspell:disable-next-line
    header: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
    payload: "eyJpc3MiOiJwb3J0Zm9saW8iLCJhdWQiOiJ5b3UiLCJleHAiOjQxMDI0NDQ3OTl9",
    signature: "XAhY31hZiI3f7v292C8OM_8H3ZRqlDSwbBPSbbsKmtQ",
  },
  result: "Valid",
  issuer: "portfolio",
  audience: "you",
  checks: [
    "WithSigningKeyFromSecret",
    "WithIssuer",
    "WithAudience",
    "WithExpiryDate",
  ],
};

// The Draughts Game drawing: a light man jumps a dark man, under the house rules (spec
// section 6.1.5, test 17). The position is the one in d-modern-v3.html.
export const draughtsCapture: DraughtsPosition = {
  light: [
    { x: 6, y: 7 },
    { x: 2, y: 7 },
    { x: 5, y: 6 },
    { x: 1, y: 6 },
    { x: 4, y: 5 },
  ],
  dark: [
    { x: 3, y: 4 },
    { x: 0, y: 3 },
    { x: 6, y: 1 },
    { x: 2, y: 1 },
    { x: 5, y: 0 },
    { x: 1, y: 0 },
  ],
  move: { from: { x: 4, y: 5 }, over: { x: 3, y: 4 }, to: { x: 2, y: 3 } },
};

// The Picktime Automation drawing, from the PicktimeAutomation README: at 00:05 London
// time it books 17:00, 18:00 and 19:00, seven days ahead. It books target 2b, and 3a for
// each hour where 2b is taken.
export const picktimeDrawing = {
  before: "00:04",
  runsAt: "00:05",
  zone: "London time",
  ahead: "Seven days ahead",
  result: "Three booked",
  targets: ["1a", "1b", "2a", "2b", "3a", "3b", "4a", "4b"],
  preferred: ["2b", "3a"],
  hours: [
    { time: "17:00", taken: ["1a", "3b"], booked: "2b" },
    { time: "18:00", taken: ["1b", "2b", "3b"], booked: "3a" },
    { time: "19:00", taken: ["2a"], booked: "2b" },
  ],
};
