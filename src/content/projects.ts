import type { DraughtsPosition, ProjectCard } from "@/types/content";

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
