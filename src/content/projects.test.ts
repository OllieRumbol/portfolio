import { describe, expect, it } from "vitest";
import {
  caseStudies,
  draughtsCapture,
  earlierProjects,
  jwtDrawing,
  picktimeDrawing,
  portfolioDrawing,
  projectCards,
  projectsIntro,
} from "@/content/projects";
import { captureFaults } from "@/lib/draughts";

// The made-up key that signed the drawing's token. It is here, not in the content, so it
// never ships in the page's script.
const signingKey = "made-up key for the home page drawing";

// Base64url to text, with the browser's atob.
const decode = (part: string) =>
  atob(part.replaceAll("-", "+").replaceAll("_", "/"));

const readPart = (part: string) =>
  JSON.parse(decode(part)) as Record<string, unknown>;

// The HS256 signature of a token's first two parts, in base64url, with Web Crypto.
async function sign(text: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(signingKey),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const bytes = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, encoder.encode(text)),
  );
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

describe("the project cards", () => {
  it("show the three featured projects in the spec's order (spec section 6.1.5)", () => {
    expect(projectCards.map((card) => card.name)).toEqual([
      "JWT Validator",
      "Draughts Game",
      "Picktime Automation",
    ]);
  });
});

// Test 17: the Draughts card shows a legal capture under the house rules.
describe("the Draughts drawing (test 17)", () => {
  it("is a legal capture: dark squares, light moving up, a light man jumping a dark man to an empty square", () => {
    expect(captureFaults(draughtsCapture)).toEqual([]);
  });
});

// Each detail is accurate (spec section 6.5, item 6): the token passes the four checks the
// drawing ticks.
describe("the JWT Validator drawing", () => {
  const { header, payload, signature } = jwtDrawing.token;

  it("WithSigningKeyFromSecret: the HS256 signature matches the key", async () => {
    expect(readPart(header)).toEqual({ alg: "HS256", typ: "JWT" });

    expect(signature).toBe(await sign(`${header}.${payload}`));
  });

  it("WithIssuer and WithAudience: the claims match", () => {
    expect(readPart(payload)).toMatchObject({
      iss: jwtDrawing.issuer,
      aud: jwtDrawing.audience,
    });
  });

  it("WithExpiryDate: the token is still valid in 2099", () => {
    const { exp } = readPart(payload);

    expect(exp).toBeGreaterThanOrEqual(Date.UTC(2099, 11, 31) / 1000);
  });
});

describe("the Picktime drawing", () => {
  it("books the preferred target, and the fallback only where it is taken", () => {
    const [preferred, fallback] = picktimeDrawing.preferred;

    for (const hour of picktimeDrawing.hours) {
      const preferredFree = !hour.taken.includes(preferred);
      expect(hour.booked, hour.time).toBe(preferredFree ? preferred : fallback);
      expect(hour.taken, hour.time).not.toContain(hour.booked);
    }
  });

  it("books 17:00, 18:00 and 19:00, as the PicktimeAutomation README says", () => {
    expect(picktimeDrawing.hours.map((hour) => hour.time)).toEqual([
      "17:00",
      "18:00",
      "19:00",
    ]);
  });
});

// Spec section 6.1.5, item 2: each case study is the problem, how it's built, the result,
// and the technology and links.
describe("the case studies", () => {
  const sentences = (text: string) =>
    text.split(/(?<=[.!?])\s+/).filter((sentence) => sentence.length > 0);

  it("show the four case studies, in the spec's order", () => {
    expect(caseStudies.map((study) => study.id)).toEqual([
      "jwt",
      "draughts",
      "picktime",
      "portfolio",
    ]);
  });

  // Each id is a section's anchor, so two the same would break the index's links.
  it("give each case study its own id", () => {
    const ids = caseStudies.map((study) => study.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  // The id is used in the index's link and in the section's id, so a space or a "#" in it
  // would break both (code review of T16).
  it.each(caseStudies)("$name has an id that works as an anchor", (study) => {
    expect(study.id).toMatch(/^[a-z][a-z0-9-]*$/);
  });

  it("are counted right in the page's introduction", () => {
    expect(projectsIntro).toMatch(
      /^Four projects .* and two from earlier on\./,
    );
    expect(caseStudies).toHaveLength(4);
    expect(earlierProjects).toHaveLength(2);
  });

  it.each(caseStudies)(
    "$name states the problem in one or two sentences",
    (study) => {
      expect(sentences(study.problem).length).toBeGreaterThanOrEqual(1);
      expect(sentences(study.problem).length).toBeLessThanOrEqual(2);
    },
  );

  it.each(caseStudies)("$name gives each part one sentence", (study) => {
    for (const part of study.parts) {
      expect(sentences(part.text), part.title).toHaveLength(1);
    }
  });

  // CodeText shows the text between two backticks as code, so an unpaired one would turn
  // the rest of the sentence into code.
  it.each(caseStudies)("$name closes every backtick it opens", (study) => {
    const texts = [
      study.problem,
      ...study.parts.flatMap((part) => [part.text, part.where ?? ""]),
    ];

    for (const text of texts) {
      expect(text.split("`").length % 2, text).toBe(1);
    }
  });

  // A result still to be written is a placeholder, which the release check finds.
  it.each(caseStudies)(
    "$name shows one to four results, or a placeholder",
    (study) => {
      if (study.results.length === 0) {
        expect(study.countedOn).toContain("[PLACEHOLDER:");
        return;
      }
      expect(study.results.length).toBeLessThanOrEqual(4);
    },
  );

  // Spec section 6.1.5: each number says what was counted and when.
  it.each(caseStudies.filter((study) => study.results.length > 0))(
    "$name says when the results were counted",
    (study) => {
      expect(study.countedOn).toMatch(
        /\b\d{1,2} (January|February|March|April|May|June|July|August|September|October|November|December) \d{4}\b/,
      );
    },
  );

  it.each(caseStudies)(
    "$name links to the technology and the code",
    (study) => {
      expect(study.technology.length).toBeGreaterThan(0);
      expect(study.links.length).toBeGreaterThan(0);
      for (const link of study.links) {
        expect(link.href, link.label).toMatch(/^https:\/\//);
      }
    },
  );

  it("Draughts Game says it was built for the grandad, and links to the About page", () => {
    const draughts = caseStudies.find((study) => study.id === "draughts");

    expect(draughts?.note?.text).toMatch(/grandad/);
    expect(draughts?.note?.link.href).toBe(
      "https://ollierumbol.github.io/draughtsgame/#/about",
    );
  });

  // The figures from the PicktimeAutomation repository, counted on 8 December 2026.
  it("Picktime Automation shows the counted figures", () => {
    const picktime = caseStudies.find((study) => study.id === "picktime");

    expect(picktime?.results.map((stat) => stat.value)).toEqual([
      "00:05",
      "107",
      "25",
      "£0",
    ]);
  });

  // The figures from the DraughtsGameFunction repository (spec section 6.1.5).
  it("Draughts Game shows the measured figures", () => {
    const draughts = caseStudies.find((study) => study.id === "draughts");

    expect(draughts?.results.map((stat) => stat.value)).toEqual([
      "96.2%",
      "100%",
      "92%",
      "3×",
    ]);
  });
});

// Spec section 6.1.5, items 1 and 2: the smaller entries under the case studies.
describe("the earlier projects", () => {
  it("show the Tree Calculator and Dynamic Vue Modal, in the spec's order", () => {
    expect(earlierProjects.map((project) => project.name)).toEqual([
      "Tree Calculator",
      "Dynamic Vue Modal",
    ]);
  });

  it.each(earlierProjects)(
    "$name has its text, technology and a link to the code",
    (project) => {
      expect(project.text.length).toBeGreaterThan(0);
      expect(project.tags.length).toBeGreaterThan(0);
      expect(project.links.length).toBeGreaterThan(0);
      for (const link of project.links) {
        expect(link.href, link.label).toMatch(/^https:\/\//);
      }
    },
  );
});

// The design review of T16 found the sum split across two lines.
it("keeps the Tree Calculator's sum on one line", () => {
  const noBreak = String.fromCodePoint(0xa0);

  expect(earlierProjects[0].text).toContain(
    ["5", "+", "3", "×", "4"].join(noBreak),
  );
});

// The Portfolio drawing: where this site is in its own process.
describe("the Portfolio drawing", () => {
  it("has the current stage among its stages", () => {
    expect(portfolioDrawing.stages.map((stage) => stage.name)).toContain(
      portfolioDrawing.current,
    );
  });

  it("dates each approved stage", () => {
    const current = portfolioDrawing.stages.findIndex(
      (stage) => stage.name === portfolioDrawing.current,
    );

    for (const stage of portfolioDrawing.stages.slice(0, current)) {
      expect(stage.note, stage.name).toMatch(
        /^Approved \d{1,2} [A-Z][a-z]{2}$/,
      );
    }
  });
});
