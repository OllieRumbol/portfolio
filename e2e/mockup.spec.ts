// Test 12: the helper that compares a page's main measurements with its mock-up (spec
// section 6.5, item 5; plan section 7.2). Each page task adds its own parts: T10 onwards.
import { expect, test } from "@playwright/test";
import { sitePages } from "./everyPage.ts";
import {
  differencesFromMockup,
  mockupAddress,
  mockupWidths,
  type Part,
} from "./mockupMeasures.ts";

const fixture = (file: string) =>
  new URL(`fixtures/mockup/${file}`, import.meta.url).href;

test.describe("the mock-up comparison (test 12)", () => {
  const fixtureParts: Part[] = [
    { measure: "content width", name: "Main", mockup: "main", page: "main" },
    { measure: "title size", name: "Page title", mockup: "h1", page: "h1" },
    {
      measure: "card radius",
      name: "Card",
      mockup: ".card",
      page: ".cards > div",
    },
    { measure: "grid columns", name: "Cards", mockup: ".grid", page: ".cards" },
  ];

  test("finds no difference between a mock-up and itself", async ({ page }) => {
    const parts = fixtureParts.map((part) => ({ ...part, page: part.mockup }));

    const differences = await differencesFromMockup(
      page,
      fixture("mockup.html"),
      fixture("mockup.html"),
      parts,
    );

    expect(differences).toEqual([]);
  });

  test("finds each of the four measures when they drift", async ({ page }) => {
    const differences = await differencesFromMockup(
      page,
      fixture("drifted.html"),
      fixture("mockup.html"),
      fixtureParts,
    );

    expect(differences).toEqual([
      '1280 px, content width "Main": page 1168 px, mock-up 1096 px',
      '1280 px, title size "Page title": page 40 px, mock-up 104 px',
      '1280 px, card radius "Card": page 12 px, mock-up 24 px',
      '1280 px, grid columns "Cards": page 576 px 576 px, mock-up 354.7 px 354.7 px 354.7 px',
      '375 px, content width "Main": page 343 px, mock-up 335 px',
      '375 px, title size "Page title": page 40 px, mock-up 48 px',
      '375 px, card radius "Card": page 12 px, mock-up 24 px',
      '375 px, grid columns "Cards": page 163.5 px 163.5 px, mock-up 335 px',
    ]);
  });

  test("reports a part it cannot find", async ({ page }) => {
    const parts: Part[] = [
      {
        measure: "card radius",
        name: "Card",
        mockup: ".card",
        page: ".no-such-card",
      },
    ];

    const differences = await differencesFromMockup(
      page,
      fixture("mockup.html"),
      fixture("mockup.html"),
      parts,
    );

    expect(differences).toEqual(
      mockupWidths.map(
        (width) =>
          `${width} px, card radius "Card": page not found, mock-up 24 px`,
      ),
    );
  });
});

// The parts every page shares already: the top bar and the main content width. Each page
// task adds its titles, cards and grids.
const mockups: Partial<Record<string, string>> = {
  "": "d-modern-v3.html",
  "experience/": "experience.html",
  "projects/": "projects-v3.html",
  "claude/": "claude.html",
};

// A new page fails at once with a clear message until it has a mock-up here.
function mockupFor(address: string) {
  const mockup = mockups[address];
  if (mockup === undefined) {
    throw new Error(`No mock-up for /portfolio/${address}. Add it to mockups.`);
  }
  return mockup;
}

test.describe("each page's shared parts match its mock-up (test 12)", () => {
  const sharedParts: Part[] = [
    {
      measure: "content width",
      name: "Top bar",
      mockup: '.bar nav[aria-label="Main"]',
      page: 'header nav[aria-label="Main"]',
    },
    {
      measure: "content width",
      name: "Page content",
      mockup: "main.wrap, main > .wrap",
      page: "main",
    },
  ];
  const pages = [
    ...sitePages.map(({ address }) => ({
      address,
      mockup: mockupFor(address),
    })),
    { address: "no-such-page", mockup: "not-found.html" },
  ];

  for (const { address, mockup } of pages) {
    test(`/portfolio/${address} matches ${mockup}`, async ({ page }) => {
      const differences = await differencesFromMockup(
        page,
        address,
        mockupAddress(mockup),
        sharedParts,
      );

      expect(differences).toEqual([]);
    });
  }
});

// The home page introduction, option F, which the owner chose on 2027-01-02 (spec section
// 6.5, item 5).
test("the home page's introduction matches option F in hero-phone-options.html (test 12)", async ({
  page,
}) => {
  const introductionParts: Part[] = [
    { measure: "title size", name: "Name", mockup: ".name", page: "h1" },
    {
      measure: "title size",
      name: "First sentence",
      mockup: ".lede",
      page: "main header > p",
    },
  ];

  const differences = await differencesFromMockup(
    page,
    "",
    mockupAddress("hero-phone-options.html?option=f&theme=dark"),
    introductionParts,
  );

  expect(differences).toEqual([]);
});

// T10: the career strip. The title's parts are in option F, above.
test("the home page's career strip matches d-modern-v3.html (test 12)", async ({
  page,
}) => {
  const homeParts: Part[] = [
    {
      measure: "title size",
      name: "Experience, drawn to scale",
      mockup: ".band:has(.career) h2",
      page: "section:has(ol > li > a) h2",
    },
    {
      measure: "card radius",
      name: "Career block",
      mockup: ".career li",
      page: "section ol:has(> li > a) > li > a",
    },
    {
      measure: "content width",
      name: "Career strip",
      mockup: ".career",
      page: "section ol:has(> li > a)",
    },
  ];

  const differences = await differencesFromMockup(
    page,
    "",
    mockupAddress("d-modern-v3.html"),
    homeParts,
  );

  expect(differences).toEqual([]);
});

// T11: the project cards. The mock-up lays them on a 12-column grid and the page on a
// 3-column one, so the card widths are compared, not the columns.
test("the home page's project cards match d-modern-v3.html (test 12)", async ({
  page,
}) => {
  const cardParts: Part[] = [
    {
      measure: "card radius",
      name: "Project card",
      mockup: ".dock .card",
      page: "main article",
    },
    {
      measure: "content width",
      name: "Project card",
      mockup: ".dock .card",
      page: "main article",
    },
    {
      measure: "card radius",
      name: "Drawing",
      mockup: ".dock .visual",
      page: "main article [role=img]",
    },
    {
      measure: "content width",
      name: "Drawing",
      mockup: ".dock .visual",
      page: "main article [role=img]",
    },
    {
      measure: "title size",
      name: "Card title",
      mockup: ".dock h3",
      page: "main article h2",
    },
  ];

  const differences = await differencesFromMockup(
    page,
    "",
    mockupAddress("d-modern-v3.html"),
    cardParts,
  );

  expect(differences).toEqual([]);
});

// T12: the Claude teaser, the testimonials and the closing contact.
test("the home page's Claude teaser, testimonials and closing contact match d-modern-v3.html (test 12)", async ({
  page,
}) => {
  const teaser = "main section:has(aside)";
  const closingParts: Part[] = [
    {
      measure: "grid columns",
      name: "Claude teaser",
      mockup: ".split",
      page: teaser,
    },
    {
      measure: "title size",
      name: "Agreed in writing before any code",
      mockup: ".split h2",
      page: `${teaser} h2`,
    },
    {
      measure: "grid columns",
      name: "Five steps",
      mockup: ".steps",
      page: `${teaser} ol:has(button)`,
    },
    {
      measure: "card radius",
      name: "Pull request",
      mockup: ".pr",
      page: "main aside",
    },
    {
      measure: "content width",
      name: "Pull request",
      mockup: ".pr",
      page: "main aside",
    },
    {
      measure: "title size",
      name: "Pull quote",
      mockup: ".voices blockquote",
      page: "main blockquote",
    },
    {
      measure: "title size",
      name: "Want to talk?",
      mockup: ".cta h2",
      page: "main > section:last-child h2",
    },
  ];

  const differences = await differencesFromMockup(
    page,
    "",
    mockupAddress("d-modern-v3.html"),
    closingParts,
  );

  expect(differences).toEqual([]);
});

// T13: the Experience page title, the career timeline and the Logistics UK section.
test("the Experience page's timeline and Logistics UK section match experience.html (test 12)", async ({
  page,
}) => {
  const timeline = 'section[aria-label="Career, drawn to scale"]';
  const year = "#logistics [role=tabpanel]:not([hidden])";
  const experienceParts: Part[] = [
    {
      measure: "title size",
      name: "Experience",
      mockup: ".ex-head h1",
      page: "h1",
    },
    {
      measure: "content width",
      name: "Career timeline",
      mockup: ".ex-time",
      page: timeline,
    },
    {
      measure: "card radius",
      name: "Career timeline",
      mockup: ".ex-time",
      page: timeline,
    },
    {
      measure: "card radius",
      name: "Career block",
      mockup: ".ex-bar a",
      page: `${timeline} ol a`,
    },
    {
      measure: "grid columns",
      name: "Logistics UK",
      mockup: "#logistics",
      page: "#logistics",
    },
    {
      measure: "card radius",
      name: "Facts",
      mockup: "#logistics .ex-facts",
      page: "#logistics aside",
    },
    {
      measure: "title size",
      name: "Logistics UK",
      mockup: "#logistics h2",
      page: "#logistics h2",
    },
    {
      measure: "card radius",
      name: "Year",
      mockup: ".ex-year",
      page: year,
    },
    {
      measure: "content width",
      name: "2026 chart",
      mockup: ".ex-gantt",
      page: `${year} [role=img]`,
    },
    {
      measure: "grid columns",
      name: "Project cards",
      mockup: ".ex-year .ex-cards",
      page: `${year} ul`,
    },
  ];

  const differences = await differencesFromMockup(
    page,
    "experience/",
    mockupAddress("experience.html"),
    experienceParts,
  );

  expect(differences).toEqual([]);
});

// T14: the PageSuite steps, AXA PPP, the skill map and the education cards.
test("the Experience page's PageSuite, AXA PPP, skills and education match experience.html (test 12)", async ({
  page,
}) => {
  const experienceParts: Part[] = [
    {
      measure: "grid columns",
      name: "PageSuite",
      mockup: "#pagesuite",
      page: "#pagesuite",
    },
    {
      measure: "card radius",
      name: "Steps",
      mockup: ".ex-climb",
      page: "#pagesuite div:has(> [role=group])",
    },
    {
      measure: "content width",
      name: "Steps",
      mockup: ".ex-climb",
      page: "#pagesuite div:has(> [role=group])",
    },
    {
      measure: "grid columns",
      name: "AXA PPP",
      mockup: "#axa",
      page: "#axa",
    },
    {
      measure: "title size",
      name: "Skills",
      mockup: "#skills > h2",
      page: "#skills > h2",
    },
    {
      measure: "card radius",
      name: "Places",
      mockup: ".ex-where",
      page: "#skills div:has(> [aria-live])",
    },
    {
      measure: "grid columns",
      name: "Skill groups",
      mockup: ".ex-groups",
      page: "#skills div:has(> div > h3)",
    },
    {
      measure: "card radius",
      name: "Skill group",
      mockup: ".ex-group",
      page: "#skills div:has(> h3)",
    },
    {
      measure: "title size",
      name: "Education",
      mockup: "#education > h2",
      page: "#education > h2",
    },
    {
      measure: "grid columns",
      name: "Education",
      mockup: ".ex-edu",
      page: "#education > div",
    },
    {
      measure: "card radius",
      name: "Degree",
      mockup: ".ex-card",
      page: "#education article",
    },
    {
      measure: "grid columns",
      name: "Grade chart",
      mockup: ".ex-grades",
      page: "#education [role=img]",
    },
  ];

  const differences = await differencesFromMockup(
    page,
    "experience/",
    mockupAddress("experience.html"),
    experienceParts,
  );

  expect(differences).toEqual([]);
});

// T15 and T16: the Projects page title, the index, the three case studies, the earlier
// projects and the closing contact. The page's parts are found by their structure, as the
// class names are hashed.
test("the Projects page matches projects-v3.html (test 12)", async ({
  page,
}) => {
  const projectParts: Part[] = [
    {
      measure: "title size",
      name: "Projects",
      mockup: ".page-head h1",
      page: "h1",
    },
    {
      measure: "grid columns",
      name: "Index",
      mockup: ".index",
      page: 'nav[aria-label="Projects on this page"]',
    },
    {
      measure: "card radius",
      name: "Index tile",
      mockup: ".index a",
      page: 'nav[aria-label="Projects on this page"] a',
    },
  ];
  for (const id of ["jwt", "draughts", "picktime"]) {
    projectParts.push(
      {
        measure: "grid columns",
        name: `${id} case study`,
        mockup: `#${id}`,
        page: `#${id}`,
      },
      {
        measure: "card radius",
        name: `${id} drawing`,
        mockup: `#${id} .specimen`,
        page: `#${id} figure`,
      },
      {
        measure: "content width",
        name: `${id} drawing`,
        mockup: `#${id} .visual`,
        page: `#${id} figure [role=img]`,
      },
      {
        measure: "title size",
        name: `${id} name`,
        mockup: `#${id} h2`,
        page: `#${id} h2`,
      },
      {
        measure: "grid columns",
        name: `${id} how it's built`,
        mockup: `#${id} .hb-flow`,
        page: `#${id} div[data-play]:has(h4)`,
      },
      {
        measure: "card radius",
        name: `${id} part`,
        mockup: `#${id} .hb-node`,
        page: `#${id} div:has(> h4)`,
      },
      {
        measure: "grid columns",
        name: `${id} results`,
        mockup: `#${id} .stats`,
        page: `#${id} h3:nth-of-type(3) + div`,
      },
    );
  }
  projectParts.push(
    {
      measure: "title size",
      name: "Earlier projects",
      mockup: ".earlier > h2",
      page: "#earlier > h2",
    },
    {
      measure: "grid columns",
      name: "Earlier projects",
      mockup: ".pair",
      page: "#earlier > div",
    },
    {
      measure: "card radius",
      name: "Earlier project",
      mockup: ".pair .card",
      page: "#earlier article",
    },
    {
      measure: "content width",
      name: "Earlier project drawing",
      mockup: ".pair .visual",
      page: "#earlier [role=img]",
    },
    {
      measure: "title size",
      name: "Closing contact",
      mockup: ".cta h2",
      // The only section on this page without an id, wherever it sits.
      page: "main > section:not([id]) h2",
    },
  );

  const differences = await differencesFromMockup(
    page,
    "projects/",
    mockupAddress("projects-v3.html"),
    projectParts,
  );

  expect(differences).toEqual([]);
});

// The Claude page title, the loop, the setup parts (T17), the results (T18), the pace and
// the closing contact.
test("the Claude page's loop, setup parts and results match claude.html (test 12)", async ({
  page,
}) => {
  const loop = 'section[aria-label="The way of working"]';
  const setup = "main section:has(article)";
  const results = "main section:has(> div > ul)";
  const claudeParts: Part[] = [
    {
      measure: "title size",
      name: "How I work with Claude",
      mockup: ".cl-head h1",
      page: "h1",
    },
    {
      measure: "grid columns",
      name: "Page head",
      mockup: ".cl-head",
      page: "main > header",
    },
    {
      measure: "content width",
      name: "Loop",
      mockup: ".cl-loop",
      page: loop,
    },
    { measure: "card radius", name: "Loop", mockup: ".cl-loop", page: loop },
    {
      measure: "grid columns",
      name: "Loop steps",
      mockup: ".cl-steps",
      page: `${loop} ol`,
    },
    {
      measure: "card radius",
      name: "Loop step",
      mockup: ".cl-step",
      page: `${loop} li`,
    },
    {
      measure: "title size",
      name: "The setup, part by part",
      mockup: ".cl-band > h2",
      page: `${setup} > h2`,
    },
    {
      measure: "grid columns",
      name: "Setup parts",
      mockup: ".cl-parts",
      page: `${setup} > div`,
    },
    {
      measure: "card radius",
      name: "Setup part",
      mockup: ".cl-part",
      page: `${setup} article`,
    },
    {
      measure: "title size",
      name: "Results from one project",
      mockup: ".cl-band:has(.cl-stats) > h2",
      page: `${results} > h2`,
    },
    {
      measure: "grid columns",
      name: "Results",
      mockup: ".cl-stats",
      page: `${results} ul`,
    },
    {
      measure: "card radius",
      name: "Result",
      mockup: ".cl-stat",
      page: `${results} li`,
    },
    {
      measure: "title size",
      name: "Result number",
      mockup: ".cl-stat > b",
      page: `${results} li > b`,
    },
    {
      measure: "title size",
      name: "Pace",
      mockup: ".cl-pace p",
      page: "main > section:has(+ section:last-child) p",
    },
    {
      measure: "title size",
      name: "Closing contact",
      mockup: ".cta h2",
      page: "main > section:last-child h2",
    },
  ];

  const differences = await differencesFromMockup(
    page,
    "claude/",
    mockupAddress("claude.html"),
    claudeParts,
  );

  expect(differences).toEqual([]);
});

// T19: the not-found page's 404, title and page links.
test("the not-found page matches not-found.html (test 12)", async ({
  page,
}) => {
  const notFoundParts: Part[] = [
    {
      measure: "title size",
      name: "404",
      mockup: ".nf-code",
      page: "main > p[aria-hidden]",
    },
    {
      measure: "title size",
      name: "Page not found",
      mockup: ".nf h1",
      page: "h1",
    },
    {
      measure: "grid columns",
      name: "Page links",
      mockup: ".nf-pages",
      page: "main ul",
    },
    {
      measure: "card radius",
      name: "Page link",
      mockup: ".nf-pages a",
      page: "main ul a",
    },
  ];

  const differences = await differencesFromMockup(
    page,
    "no-such-page",
    mockupAddress("not-found.html"),
    notFoundParts,
  );

  expect(differences).toEqual([]);
});
