# Portfolio Redesign — Tasks

> **What this document is for:** It answers *what do we do next?* It splits the approved design into small, verifiable steps and tracks progress against them.

Last updated: 2026-12-09

Tests are numbered as in plan section 7.2. A task that adds a test makes it pass for the pages that exist at that point. Later tasks keep it passing.

**`npm outdated` in a Verify** passes when it lists only `typescript`, which plan section 3.5 holds at 6.0. Its exit code is then 1. Any other package listed is a failure. The owner chose this on 2026-11-29.

**The page checks** are tests 2, 3, 7, 8, 9, 11, 12 and 27 to 30. From T10 on, each task makes them pass for its part of the site, in every state that part has.

## Phase 1 — Foundation

Goal: The old app is gone. A skeleton of every page builds into its own HTML file under `/portfolio/`. CI checks every pull request, and the repository rules require those checks.
Base branch: release/redesign

`release/redesign` is created from `main` after the pull request for this file merges (plan section 1.1, option A).

- [x] **T1 — Replace the old app with the new toolchain**
  - Refs: spec 3, spec 4.1 defects 7 and 9, spec 6.1.1, spec 6.1.8 item 7, spec 8 assumption 7; plan 2, plan 3.1, plan 3.2, plan 3.5 (TypeScript), plan 6 (dependencies), plan 8.2, plan 9 risk 1
  - Depends on: —
  - Done when:
    - `node -v` is checked against `.nvmrc`, as plan risk 1 says.
    - The old app is deleted: `src/`, `public/`, the Create React App setup, Bootstrap, React Router 5, the `gh-pages` package, `Articles.json`, the CV file and `.github/workflows/main_deploy.yml`. The original testimonials stay readable in the git history, with the owner's committed fix.
    - `package.json` has React 19, React Router 8 framework mode, Vite 8, the React Compiler, TypeScript 6.0 with `strict` (plan 3.5), ESLint, Prettier and Vitest. Every other package is on its current version.
    - Imports from `src` use the `@/` path alias.
    - The scripts `dev`, `build`, `typecheck`, `lint`, `format`, `format:check` and `test` work, as on the JWT Validator site.
    - One page renders "Oliver Bourne" from `src/`, and one unit test passes.
    - The local `.claude/launch.json` runs `npm run dev` on the new port.
  - Verify: `npm ci && npm run typecheck && npm run lint && npm run format:check && npm test && npm run build && npm outdated`
  - Notes:
    - Evidence: pull request #14. Node 26.13.1 installed by the owner on 2026-11-29 (plan risk 1), with npm 11.20.0.
    - Extra packages: `@react-router/node` and `isbot` (React Router's default server entry imports them), and `@vitejs/plugin-react` only for `reactCompilerPreset`.
    - Vitest runs without React Router's plugin, whose hot-reload code fails in tests (`vite.config.ts`).
    - `npm outdated` lists only TypeScript 7, which passes (see the note at the top).
    - Carried forward: favicon (T7), README (T4), `prerender` and test 25 (T2), the testimonials fixture from `f8a8089` (T6).

- [x] **T2 — Pre-render every page under /portfolio/ and prove it**
  - Refs: spec 4.1 defect 4, spec 5.1, spec 6.1.7 items 1, 2, 4 and 5, spec 6.2, spec 6.7; plan 1.1, plan 2, plan 3.5 (build and routing, page addresses, old addresses, unknown addresses), plan 7.1, plan 9 risks 2 and 9
  - Depends on: T1
  - Done when:
    - `basename` and Vite `base` are both `/portfolio/` (plan 2).
    - The build writes one HTML file for `/`, `/experience/`, `/projects/` and `/claude/`, and a `404.html` from the catch-all route, under `build/client`. The pages hold placeholder text.
    - Each page has its own `title` and `description` from `src/content/site.ts`.
    - The old-address script sends `#/aboutMe`, `#/projects`, `#/articles`, `#/cv` and any other `#/` address to the page plan section 3.5 names.
    - `scripts/serve-pages.mjs` serves `build/client` at `/portfolio/` with GitHub Pages' rules (plan 7.1). Playwright runs against it, and `npx playwright install` is part of the setup.
    - At every page and at an unknown address, every script, style and font loads under `/portfolio/`, and the console shows no error.
    - Tests 1 (title and description only), 4, 5 and 25 pass.
    - `docs/adr/0001-pre-rendered-pages-on-github-pages.md` records the decision in plan section 1.1.
  - Verify: `npm run typecheck && npm run lint && npm test && npm run build && npm run e2e && npm outdated`
  - Notes:
    - Evidence: pull request #17, ticked in pull request #18 after its CI passed (the owner's decision, 2026-11-30). The owner approved four plan changes on 2026-11-30: section 3.5 "Build and routing" and "Old addresses", risk 2, and section 6 "Untrusted HTML".
    - The `buildEnd` hook in `react-router.config.ts` moves the pages from `build/client/portfolio/` up to `build/client` and renames `404/index.html` to `404.html` (ADR 0001, plan risk 2).
    - The old-address script is in every page's `<head>` and acts only at the home page's address. The console test ignores only the not-found page's own 404 status.
    - A new page needs a route in `src/routes.ts` and its address in `prerender`. Placeholders: the page descriptions in `src/content/site.ts` and each page's text (test 19 fails on them at the release).
    - Carried forward: the Playwright setup in the README (T4), the site address in `site.ts` (T6), axe (T8), the not-found page's content (T19), the Open Graph tags and the rest of test 1 (T20).

- [x] **T3 — Add the CI and deploy workflows and the Dependabot settings**
  - Refs: spec 4.1 defects 7 and 8, spec 6.1.2 rule 3, spec 6.1.8 items 2, 5, 6 and 7, spec 6.6 (performance); plan 6 (workflows, dependencies), plan 7.1, plan 8.2
  - Depends on: T2
  - Done when:
    - `ci.yml` runs on pull requests into `main` and `release/**`, and on pushes to them, with the jobs `checks`, `e2e`, `lighthouse` and `release-check` (plan 8.2). `release-check` runs only on pull requests into `main`.
    - `checks` runs the type check, lint, format check, spell check, unit tests, build and `npm audit --audit-level=high`.
    - The scripts `spell`, `lighthouse` and `release-check` work locally. `lighthouse` runs test 13 on every page: mobile profile, median of 3 runs, performance at least 90.
    - The spell check uses `cspell` with `@cspell/dict-en-gb` (plan 7.1).
    - Tests 13, 20 and 26 pass.
    - `deploy.yml` builds and deploys on push to `main` only, with `pages: write` and `id-token: write` on the deploy job only, and no personal access token. It is copied from the JWT Validator site.
    - Every action is first-party, at its current major version. Checkout has `persist-credentials: false`.
    - `.github/dependabot.yml` sets the version updates and the security update group exactly as plan 6 (dependencies) says: npm and GitHub Actions, Monday 07:00 `Europe/London`, a 7-day cooldown, the groups, and the `typescript` and `@types/node` ignore rules. Each setting has a comment that says why.
    - `checks`, `e2e` and `lighthouse` pass on this task's pull request.
  - Verify: `npm run spell && npm run lighthouse && npm outdated`, then `gh pr checks <this pull request>`
  - Notes:
    - Evidence: pull request #18. `checks`, `e2e` and `lighthouse` passed in CI run 46408509822. This pull request also ticked T2 (the owner's decision, 2026-11-30).
    - `release-check` runs the Playwright project `release` (`e2e/release/`), with test 21 (every external link responds, apart from LinkedIn). T18 adds test 19 to it.
    - The spell check covers `src/content/**/*.ts` only, with cspell's code dictionaries off. The en-GB dictionary accepts "-ize" forms, "center" and "gray", so the owner's wording review catches those. `@cspell/dict-en-gb` is LGPL-3.0, a dev dependency only.
    - `npm run lighthouse` uses port 4175, the installed Chrome and no upload. CI keeps the reports as an artifact. A new page needs its address in `lighthouserc.cjs` as well as in `e2e/everyPage.ts`.
    - Carried forward: the README, with `spell`, `lighthouse` and `release-check`, and `README.md` in `cspell.config.yaml` (T4). The rulesets (T5). Firefox and WebKit in the `e2e` job for test 27 (T8).

- [x] **T4 — Write the README and the root files**
  - Refs: spec 6.1.8 item 8; plan 3.5 (root files)
  - Depends on: T3
  - Done when:
    - `README.md` says what the site is, how to run it, how to test it and how it deploys, and that the licence covers the code only.
    - `LICENSE` holds the MIT licence.
    - `SECURITY.md` says how to report a problem.
    - `CONTRIBUTING.md` says this is a personal site and not open to contributions.
    - Every command in the README runs as written.
  - Verify: `npm run format:check && npm run spell`, then run each command in the README.
  - Notes:
    - Evidence: pull request #19. `checks`, `e2e` and `lighthouse` passed in CI run 46605188635. Each command in the README ran as written on 2026-12-01.
    - The README follows the Draughts and JWT Validator READMEs. `LICENSE`, `SECURITY.md` and `CONTRIBUTING.md` follow TrackpadWhiteboard's. `LICENSE` names "Oliver Bourne", 2026.
    - `SECURITY.md` asks for a GitHub issue. Private vulnerability reporting is off in the repository settings.
    - `cspell.config.yaml` checks `README.md`, with `mockups` and `nvmrc` added as words. `SECURITY.md` and `CONTRIBUTING.md` are not spell checked.
    - Carried forward: the branch rules in the README (T5). Firefox, WebKit and axe in the README (T8). Test 19 in the README's `release-check` row (T18). `e2e:live` in the README (T21).

- [x] **T5 — Protect `main` and `release/**` and turn on Dependabot alerts**
  - Refs: spec 6.1.8 items 1 to 4, spec 9; plan 6 (dependencies), plan 8.2, plan 8.3
  - Depends on: T3
  - Done when:
    - The owner has turned on a ruleset for `main`: pull request required with 0 approvals, `checks`, `e2e`, `lighthouse` and `release-check` required, no bypass, no force push, no deletion.
    - The owner has turned on a ruleset for `release/**`: the same rules, with `checks`, `e2e` and `lighthouse` required, and deletion allowed.
    - The owner has turned on Dependabot alerts and "Automatically delete head branches". Security updates stay off until the release (plan 6).
    - A test pull request into `release/redesign` with a failing check cannot merge. It is closed afterwards.
  - Verify: `gh api repos/OllieRumbol/portfolio/rulesets`, then `gh api repos/OllieRumbol/portfolio/rulesets/<id>` for each ruleset, `gh api repos/OllieRumbol/portfolio/vulnerability-alerts`, `gh api repos/OllieRumbol/portfolio --jq .delete_branch_on_merge`, and the test pull request's merge state.
  - Notes:
    - Evidence: pull request #21, and test pull request #20, whose failing `checks` blocked the merge (`BLOCKED`, `viewerCanMergeAsAdmin: false`). The owner changed the settings on 2026-12-01, and `gh api` checked each one.
    - The rulesets copy the JWT Validator site's: "Protect main" (`checks`, `e2e`, `lighthouse`, `release-check`) and "Protect release branches" (`release/**/*`, the first three). Checks come from GitHub Actions. No bypass.
    - Dependabot alerts are on. Security updates stay off until the release. The README's "Branches" section describes the rulesets (from T4).
    - No pull request into `main` can merge until the four checks pass. Only a branch that holds `ci.yml`, such as `release/redesign` or a branch from it, can pass before the release.
    - Carried forward: turn on Dependabot security updates after the release (T23). Not checked: whether the `release/**` ruleset blocks pushing a new release branch (`do_not_enforce_on_create: false`). Check it before the next release branch.

## Phase 2 — Shared parts

Goal: Every page shares one set of content types, one look, one top bar, one footer, one theme and one set of checks, before any page is built.
Base branch: release/redesign

- [x] **T6 — Add the content types and the shared content**
  - Refs: spec 5.2, spec 6.1.1, spec 6.1.2 rule 4, spec 6.1.5 item 5; plan 3.3, plan 3.4
  - Depends on: T2
  - Done when:
    - `src/types/content.ts` holds the types in plan section 3.3.
    - `site.ts`, which T2 started, gains the site address and the LinkedIn and GitHub addresses. `profile.ts` holds the name, the job title and the summary.
    - The UI parts in plan section 3.1 (`Card`, `Tag`, `Stat`, `Chip`, `Section`) exist, with component tests.
    - Missing content uses the placeholder form in plan section 3.4.
  - Verify: `npm run typecheck && npm run lint && npm test`
  - Notes:
    - Evidence: pull request #22. Probes for each rule, and both review rounds, are in its description.
    - The summary in `profile.ts` is a draft. The owner approves its wording in pull request #22 (plan section 3.7). T10 shows it.
    - The UI parts use T7's colour variables, so they have no colours until T7. A page passes `className` to `Card` for a wider grid span, and to `Section` for the content width. `Section`'s link is internal only.
    - Outside the list: a placeholder-form test on `src/content` and `src/pages`. `tsconfig.node.json` has the `@/` alias for the e2e tests. The spell check skips `*.test.ts`.
    - Carried forward: the testimonials fixture from `f8a8089` (T12). The test for spec 6.1.5 item 5 (T16).

- [x] **T7 — Add the design tokens, theme, print styles, top bar and footer**
  - Refs: spec 6.1.9 item 1, spec 6.5 items 1, 2, 3, 8 and 9, spec 6.6 (accessibility, privacy), spec 6.7; plan 3.5 (styling, fonts, theme, printing, light theme badge green), plan 3.6, plan 4
  - Depends on: T6
  - Done when:
    - `tokens.css` holds every colour in plan section 3.6, for both themes, including `--green-on-soft`, the board squares, the glow, the shadow and the terminal colours. `base.css` holds the type sizes, content width, radii and print styles.
    - Geist and Geist Mono are self-hosted, with only the weights plan section 3.5 names.
    - The theme script in `<head>` sets the theme before the page paints. The toggle switches the theme, the icon and the label, and the choice holds across pages and reloads. If storage is blocked, the theme follows the device.
    - The top bar and the footer match the approved mock-ups at 375 px and 1280 px, in both themes. Both have "Message me on LinkedIn".
    - A favicon in `public/` uses the OB mark from the top bar, as an SVG with a PNG fallback, linked from `root.tsx`. The old icon went with `public/` in T1. The owner chose this on 2026-11-30.
    - Tests 6, 10 and 30 pass.
  - Verify: `npm run typecheck && npm run lint && npm test && npm run build && npm run e2e && npm run lighthouse && npm outdated`
  - Notes:
    - Evidence: pull request #23. The owner chose the footer on 2026-12-02: the name and job title, "Message me on LinkedIn" and "GitHub", and no page links.
    - The dark theme is inside `@media screen`, so pages print light. Test 30 checks hidden tab panels in print when T13 and T14 add them. Without JavaScript the page is light.
    - `public/favicon.png` is rendered from `favicon.svg` at 32 × 32 px with Playwright's Chromium. Vitest reads `tokens.css` through `css.include`. Write only `backdrop-filter`: the build adds the prefix.
    - The button styles are in `TopBar.module.css`. T12's contact action may need them shared.
    - T7b adds the phone menu, because the top bar has no page links below 641 px (spec 6.1.7 item 1). It also adds a bolder current page link with a green dot, which the owner chose on 2026-12-02, because only colour marked it (2.28:1 in dark).

- [x] **T7b — Add the phone menu and the current page mark**
  - Refs: spec 6.1.7 item 1, spec 6.5 items 5, 8 and 9, spec 6.6 (accessibility); plan 3.2, plan 3.6, plan 7.2 test 31
  - Depends on: T7
  - Done when:
    - At 640 px and below, the top bar has a menu button next to the theme toggle. Above 640 px, only the current page mark changes.
    - Above 640 px, the current page link is bolder, with a green dot under it, as in option C of `current-page-options.html`. The links do not move when the current page changes.
    - The menu links to Experience, Projects and Claude, and has "Message me on LinkedIn". The current page has a dot and bold text.
    - The menu closes with its button, with a link, with a tap outside it and with Escape. Escape returns focus to the button. Tab skips a closed menu.
    - The button has `aria-expanded` and `aria-controls`, and its label says what it does.
    - The menu matches `phone-menu.html` at 375 px, in both themes, closed and open. With reduced motion, it opens with no animation.
    - Test 31 passes. Tests 6, 10 and 30 still pass.
  - Verify: `npm run typecheck && npm run lint && npm test && npm run build && npm run e2e && npm run lighthouse && npm outdated`
  - Notes:
    - Evidence: pull request #24. Verify passed on `dab4be2`, every probe failed as expected, and every review finding is fixed. Test 31 is `e2e/phone-menu.spec.ts`.
    - `TopBar` holds the menu state. `MenuButton` and `PhoneMenu` are their own components. The panel is a second navigation, "Menu", so tests find the bar's links in "Main". Testing Library does not skip `inert`, so tests check it.
    - Outside the Done-when list, with tests: the menu closes on any change of page and stays closed on a return, on Tab out of the bar, and when the window grows past 640 px (`phoneWidth` in `TopBar.tsx` must match the CSS). Choosing an item focuses the button.
    - The scrim is outside `<header>`, because the header's `backdrop-filter` holds a fixed child inside the bar. New token `--menu-shadow`: the dark panel's drop shadow from `phone-menu.html`.
    - The owner accepted on 2026-12-02 that the phone menu needs JavaScript (spec 6.7, plan 4). Test 2 (T8) checks the top bar's page links at desktop width.

- [x] **T8 — Add the page checks for content, motion, accessibility and links**
  - Refs: spec 6.1.7 item 3, spec 6.5 items 9 and 10, spec 6.6 (accessibility, privacy, browsers), spec 6.7; plan 3.5 (animations, interactive details without JavaScript), plan 4, plan 7.1, plan 7.2
  - Depends on: T7
  - Done when:
    - `usePlayOnView` and `useReducedMotion` exist and are tested. Without JavaScript, without `IntersectionObserver`, or with reduced motion, an element shows its finished state.
    - Tests 2, 3, 7, 9, 11, 27, 28 and 29 run on every page, in both themes. Test 27 runs in Chromium, Firefox and WebKit.
  - Verify: `npm run typecheck && npm run lint && npm test && npm run build && npm run e2e && npm outdated`
  - Notes:
    - Evidence: pull request #25. Verify passed on `7e33778` in Chromium and WebKit; CI runs Firefox, which does not start on the owner's machine. Every probe failed as expected, except axe on contrast (below).
    - A drawing puts `usePlayOnView`'s state in `data-play`: "finished" (pre-rendered, reduced motion, no IO), "waiting" or "playing" (once, at 30 % on screen). Plan 3.5 changed to say so, approved 2026-12-03.
    - For T10 onwards: the drawing checks in `motion.spec.ts` find nothing until the first drawing. A drawing's waiting pose goes in `@media screen` only, so it prints finished. Test 2 compares headings and links only, so keep projects, years and PageSuite roles as headings or links, or extend test 2.
    - Axe cannot judge contrast over the background glow, so test 10 checks contrast (plan 7.2 test 9, approved 2026-12-03). Without JavaScript, test 2 sees the light theme only.
    - Outside the Done-when list: a space in the top bar's LinkedIn link text (axe, WCAG 2.5.3), the WebKit 404 console check, and `@babel/core` 8.1.5.

- [x] **T9 — Add the layout check and the mock-up comparison**
  - Refs: spec 6.5 items 1, 5 and 8; plan 7.1 (the layout check), plan 7.2 tests 8 and 12
  - Depends on: T8
  - Done when:
    - Test 8 runs at the ten widths in plan section 7.2, on every page, in both themes. It reports every fault plan section 7.1 lists.
    - Each fault kind has a small fixture page that the check catches, so a check that finds nothing is known to work.
    - Test 12 has a helper that compares a page's content width, title sizes, card radii and grid columns with its mock-up, at 1280 px and 375 px.
  - Verify: `npm run typecheck && npm run lint && npm test && npm run build && npm run e2e`
  - Notes:
    - Test 8 is `e2e/layout.spec.ts` (check in `e2e/layoutFaults.ts`, fixtures in `e2e/fixtures/layout/`). Test 12's helper is `differencesFromMockup` in `e2e/mockupMeasures.ts`, used by `e2e/mockup.spec.ts`.
    - Plan 3.6 as read: a card has a background or border and radius ≥ 16 px; a short label is ≤ 4 words in a stand-alone link, button or small rounded box; overlaps count between blocks in flow only; text overflow is checked sideways only.
    - Mock-up faults for the page tasks: "Tech lead" wraps at 360 and 375 px (T14); the Draughts story block is 12 px too wide at 360 px (T15); "00:05" overflows 3 px at 1024 px (T16).
    - For T10 onwards: add each page's titles, cards and grids to test 12. Test 8 needs no change; a tab needs `role="tab"`.
    - Evidence: pull request #26

## Phase 3 — Pages

Goal: Each page is built from its approved mock-up, with its content, its unique details and the page checks. Each page's pull request has a wording table for the owner (plan section 3.7).
Base branch: release/redesign

- [x] **T10 — Build the home page title and career strip**
  - Refs: spec 6.1.1 (Introduction), spec 6.1.2, spec 6.1.9 item 1, spec 6.2, spec 6.5 items 5 and 6; plan 3.1 (home), plan 3.6, plan 3.7
  - Depends on: T6, T7, T8, T9
  - Done when:
    - The title draws the target on the centre of the "o" in Bourne, and the arrow lands in it, as in `d-modern-v3.html`. Hovering over the name shoots again.
    - The job title, the summary, the GitHub link and "Message me on LinkedIn" are visible at 375 px with no sideways scroll.
    - The career strip shows each block to scale and links to its part of the Experience page.
    - The page checks pass for this part of the page.
    - The pull request has the wording table.
  - Verify: `npm run typecheck && npm run lint && npm test && npm run build && npm run e2e && npm run lighthouse`
  - Notes:
    - Evidence: pull request #27. Owner decisions, 2026-12-03: option B in `title-summary-options.html`; each career block is one link; PageSuite role notes on mouse hover only (keyboard and touch readers get them on the Experience page); full month names; the final year's narrow text, whose words may break; the "now" text at full strength (axe contrast); newest first on a phone.
    - The title's drawn letters are `aria-hidden`, with a hidden copy of the name. Test 2 leaves out `aria-hidden` text; test 31 finds the top bar by its menu button, because the hero is a `header` too.
    - For T13: `useToday` gives the build month in the HTML and the reader's month after hydration; `lib/months.ts` counts and writes months. For T14: the four role texts in `content/experience.ts` are placeholders. For T11: the invite line under the hero.
    - Outside the Done-when list: the Experience page has the four sections the strip links to. The final-year months (October 2019 – May 2020) come from `experience.html`; the owner confirms them.
    - Open from T8: test 9's open-menu axe check can run while the menu links fade in, and fail on contrast (1 in 20 runs).

- [x] **T11 — Build the home page project cards and their drawings**
  - Refs: spec 6.1.5, spec 6.5 items 4, 6 and 9; plan 3.1 (`components/drawings`), plan 3.5 (drawings, animations), plan 3.6
  - Depends on: T10
  - Done when:
    - The three cards show the JWT Validator checks, the Draughts capture and the Picktime booking, as in `d-modern-v3.html`. Each plays on hover or focus and shows its finished state with reduced motion.
    - The cards in a row share one height, and their titles and tags line up.
    - The drawing components are shared, so the Projects page can use them.
    - Test 17 passes, and the page checks pass for the cards.
  - Verify: `npm run typecheck && npm run lint && npm test && npm run build && npm run e2e && npm run lighthouse`
  - Notes:
    - Evidence: pull request #28. Owner decisions, 2026-12-03: the new hook `usePlayOnHover` (plan 3.1 and 3.5); the types `ProjectCard`, `Square` and `DraughtsPosition` (plan 3.3); fix test 11's theme toggle race in T11.
    - Differences from `d-modern-v3.html` are in the pull request. The main one: a new token, signed with a made-up key that only `projects.test.ts` holds, which expires at 2099-12-31T23:59:59Z, because the mock-up's expired on 2026-10-31.
    - For T15: the drawings in `components/drawings` take `state` and an optional `hint`, so the Projects page can play them with `usePlayOnView`. The board size is `--cell` in `DraughtsCapture.module.css`. The drawings' content is in `content/projects.ts`.
    - Outside the Done-when list: `Card` passes article attributes; new piece colour tokens; "Picktime" is in the spell-check words; test 11 now presses Enter until the theme changes; `root.tsx` preloads the six Geist files, because the font swap moved the cards and failed Lighthouse in CI.
    - Not done: types for `jwtDrawing` and `picktimeDrawing`; they would be a further plan 3.3 change, and tests check their facts.

- [x] **T12 — Build the testimonials, the Claude teaser and the closing contact**
  - Refs: spec 4.1 defect 10, spec 6.1.1 (Testimonials), spec 6.1.2 rule 5, spec 6.1.9 item 1; plan 3.2 (testimonials), plan 3.4 (`testimonials.ts`)
  - Depends on: T10
  - Done when:
    - `testimonials.original.ts` holds the six original texts, taken from the git history of `main`, including the owner's fix.
    - `testimonials.ts` holds the six testimonials. Each matches its original, except for the corrections in spec section 6.1.2, rule 5.
    - The testimonials are in the pre-rendered HTML. Nothing loads at run time.
    - The Claude teaser and the closing contact match `d-modern-v3.html`.
    - Test 18 passes, and the page checks pass for the rest of the home page.
    - The pull request has the wording table.
  - Verify: `npm run typecheck && npm run lint && npm test && npm run build && npm run e2e && npm run lighthouse`
  - Notes:
    - Testimonials option C (owner, 2026-12-04): pull quote, name and role, and "Read {first name}’s full testimonial". `testimonials.original.ts` is generated from `f8a8089`, lines joined.
    - `useHydrated` (plan 3.1, approved 2026-12-04): everything shows before the script runs, then one at a time. Every note and full text prints.
    - New types `WorkStep`, `PullRequestCommit`, `PullRequestCard`, `ClaudeTeaserContent` (plan 3.3, approved 2026-12-04). T17 adds the Claude page's content to `claude.ts`.
    - Test 8 now opens every `details` and presses each `aria-pressed` button, for T13 and T14 too.
    - Evidence: pull request #29.

- [x] **T13 — Build the Experience career timeline and Logistics UK years**
  - Refs: spec 4.1 defects 1 and 2, spec 6.1.3, spec 6.1.3a, spec 6.5 item 6; plan 3.1 (experience), plan 3.3 (`CareerBlock`, `Year`, `YearProject`), plan 3.4 (`experience.ts`), plan 3.5 ("Now" on the timelines)
  - Depends on: T6, T7, T8, T9
  - Done when:
    - The career timeline is drawn to scale, as in `experience.html`. "Now" follows plan section 3.5: the build date in the HTML, the reader's date after hydration.
    - The Logistics UK section has the year tabs, the 2026 chart and the project cards. Without JavaScript, every year shows.
    - The entry names projects in general terms only, as spec section 6.1.3 allows.
    - Tests 15, 16 and 23 pass, and the page checks pass for this part of the page, in every tab state.
    - The pull request has the wording table.
  - Verify: `npm run typecheck && npm run lint && npm test && npm run build && npm run e2e && npm run lighthouse`
  - Notes:
    - Types `Job`, `Fact` and `Highlight` added to plan 3.3; no `YearProject.link`, so the brochureware card names vision.logistics.org.uk in plain text (owner, option B, 2026-12-07).
    - The years use the WAI-ARIA tabs pattern, which plan 3.5, the print rule in `base.css` and test 8 expect; the mock-up has a group of buttons. Each year keeps a label for no-JS and print. The tabs do not print (`data-print="hide"`).
    - The timeline is exactly to scale (the mock-up adds block padding); year marks keep a 0.06 gap (`lib/timeline.ts`). The 2026 chart shows "Now" only while the reader's month is in 2026.
    - For T14: `JobSection` in `ExperiencePage.tsx` takes a `Job` and children, for PageSuite and AXA PPP. The pagesuite, axa and education sections are placeholders.
    - Evidence: pull request #30.

- [x] **T14 — Build the PageSuite steps, AXA PPP, skills and education**
  - Refs: spec 4.1 defects 2 and 5, spec 6.1.1 (Skills, Education), spec 6.1.3a, spec 6.1.4, spec 6.1.9 item 2; plan 3.3 (`Role`, `Skill`, `Place`), plan 3.4 (`experience.ts`, `skills.ts`, `education.ts`)
  - Depends on: T13
  - Done when:
    - The PageSuite steps show one role at a time, with its dates. Without JavaScript, every role shows.
    - The skill map lights only the places where a skill was used. Only lit places are links.
    - The education section puts the degree, the grade and the university first, with the grade chart.
    - Tests 14 and 24 pass, and the page checks pass for the rest of the page, in every step and skill state.
    - The pull request has the wording table.
  - Verify: `npm run typecheck && npm run lint && npm test && npm run build && npm run e2e && npm run lighthouse`
  - Notes:
    - Owner, 2026-12-07: plan 3.3 gains `Quote`, `Grade`, `Degree`, `School` and `Job.quote`; PACE was AngularJS, so "Angular" does not light AXA PPP; "Mostly Java in the first two years" is confirmed by the owner (wording table).
    - For T15: the Projects page has placeholder sections `#jwt`, `#draughts`, `#picktime`, `#portfolio` and `#earlier` (owner, 2026-12-07). Keep these ids: `e2e/experience.spec.ts` checks every skill-map link.
    - Rule-driven differences from `experience.html`: the steps' h3 is "The roles" (test 2), a step's name is its label (WCAG 2.5.3), "Tech lead" does not wrap (plan 3.6), and unlit places are plain text.
    - `useScrollToAddressedSection` scrolls to `#section` again after hydration, because the collapsing years and roles move it. Use it on any page that collapses content.
    - Evidence: pull request #31.

- [x] **T15 — Build the Projects page with the JWT Validator and Draughts Game case studies**
  - Refs: spec 4.1 defects 3 and 6, spec 6.1.5, spec 6.5 item 6; plan 3.1 (projects), plan 3.2, plan 3.3 (`CaseStudy`, `Part`, `Stat`), plan 3.4 (`projects.ts`)
  - Depends on: T11
  - Done when:
    - The project index and the case study layout match `projects-v3.html`: problem, "How it's built", result, technology and links.
    - The JWT Validator and Draughts Game case studies are complete. The Draughts case study has the sentence about the owner's grandad, with the link to the game's About page.
    - Each result number says what was counted and when.
    - The page checks pass for this part of the page.
    - The pull request has the wording table.
  - Verify: `npm run typecheck && npm run lint && npm test && npm run build && npm run e2e && npm run lighthouse`
  - Notes:
    - Evidence: pull request #32. Owner, 2026-12-07: plan 3.3 (`CaseStudy.note`, `also`, `drawingLabel`, `caption`; `Part.inner.tags` and `timeLimit`) and spec 6.1.5 (the 92% is a score) changed. The wording choices are in the pull request.
    - The numbers were counted again on 7 December 2026: 3,380 downloads, 38 test methods, 4 versions listed on NuGet.
    - A page sizes the drawings with `--check-size`, `--board-cell` and `--token-opacity`. `usePlayOnView` gains `replay`. On this page the global 80 px scroll padding is the only offset. The drawing frame's corner is 37 px, in the mock-up too (owner, 2026-12-07).
    - Do not release between T15 and T16: the index shows two tiles, and the intro says "Four projects". Pull request #33 removed the Experience page's extra 72 px scroll offset.
    - For T16: add the Portfolio drawing to `drawings` in `CaseStudy.tsx`, replace the `laterSections` placeholders in `ProjectsPage.tsx`, add the closing contact ("Want to talk?"), and size the Picktime drawing (the mock-up uses `.faces` 0.8rem and `.cell` 32px).

- [x] **T16 — Add the Picktime case study, the earlier projects and the Site source link**
  - Refs: spec 6.1.5, spec 6.1.9 item 3; plan 3.1 (`EarlierProjects`, `ExpressionTree`, `VueModal`), plan 3.3 (`CaseStudy`, `Place`), plan 3.4 (`projects.ts`, missing content)
  - Depends on: T15
  - Done when:
    - The Picktime Automation case study is complete, as in `projects-v3.html`. The footer of every page links to the site's source (spec section 6.1.9, item 3).
    - The Tree Calculator and Dynamic Vue Modal show as earlier projects, with their drawings.
    - Adding a project needs content only (spec section 6.1.5, item 5). A component test shows it.
    - The page checks pass for the whole page.
    - The pull request has the wording table, and lists each placeholder still waiting for the owner.
  - Verify: `npm run typecheck && npm run lint && npm test && npm run build && npm run e2e && npm run lighthouse`
  - Notes:
    - Evidence: pull request #39. Owner, 2026-12-08: plan 3.3 option A (`CaseStudy.id` a `string`, one optional `drawing`, new `EarlierProject`), plan 3.1 `ClosingContact`, and plan 3.3 `Part.text` shows `backticks` as code.
    - The wording changes from the mock-up after the fact checks (107 test methods, "October to March", the earlier projects' text) are in the pull request's wording table.
    - Mock-up differences: the earlier cards have a 45 px corner (mock-up updated) with tags at the foot; no "Runs at 00:05" hint; a result value shrinks in a narrow cell.
    - Owner, 2026-12-08: the Portfolio case study, its drawing and its skill-map place are removed, and the footer has a "Site source" link (spec 6.1.5, 6.1.9 item 3). The index row has one column per project (option A); revisit it at five projects.
    - Owner, 2026-12-08: Picktime cost 8p on the Azure bill for November 2026, not £0. The Dynamic Vue third tag is AWS S3. No placeholder is left on the Projects page except its page description.

- [x] **T17 — Build the Claude page loop and setup parts**
  - Refs: spec 6.1.6, spec 6.2, spec 6.5 item 6; plan 3.1 (claude), plan 3.3 (`SetupPart`), plan 3.4 (`claude.ts`), plan 3.6 (terminal colours)
  - Depends on: T6, T7, T8, T9
  - Done when:
    - The top of the page has the work loop diagram and a summary of fewer than 100 words, as in `claude.html`.
    - Each setup part shows its decision and its reason, with its drawing.
    - Every extract is marked `approved: false` until the owner approves it.
    - The page checks pass for this part of the page.
    - The pull request has the wording table, and lists each extract for the owner to check.
  - Verify: `npm run typecheck && npm run lint && npm test && npm run build && npm run e2e && npm run lighthouse`
  - Notes:
    - Evidence: pull request #40. Owner, 2026-12-08: spec 6.1.6 "Agents" row (the code review runs in the session) and "Hooks" row (the git guard hook, shown in the Hooks part).
    - Setup facts checked on 2026-12-08 differ from the mock-up (31 changes, 7 retrospectives, 272 and 528 lines, 2 hooks, 8 plugins). The wording table and the six extracts for the owner are in the pull request.
    - The pace and `ClosingContact` already close the page. The rule chooser also speaks its choice in a hidden live region.
    - For T18: put the results and "Last updated" between the parts and the pace, recount the facts and metas, and apply the owner's answers on the plugins reason and the home teaser ("five steps", reviews).
    - Not done: the head, loop and drawing content are typed in `claude.ts`, not as plan 3.3 types, and `WorkStep` gets `reviewers` inline, as T11 did.

- [x] **T18 — Count and add the Claude results**
  - Refs: spec 6.1.6 items 3, 4 and 6; plan 3.4 (how the Claude results are counted), plan 7.2 test 19, plan 8.2
  - Depends on: T17
  - Done when:
    - Each number is counted from the Draughts Game Function repository and GitHub, with the method in plan section 3.4. The pull request shows each count and the command that produced it.
    - The page shows each number with what was counted and when, and a "Last updated" date.
    - Test 19 runs in `npm run release-check`, not in `npm test`. It fails while any extract is unapproved or any placeholder is left.
    - The page checks pass for the whole page.
  - Verify: `npm run typecheck && npm run lint && npm test && npm run build && npm run e2e && npm run lighthouse`, and `npm run release-check` reports each unapproved extract.
  - Notes:
    - Evidence: pull request #42. Counted on 2026-12-09 with plan 3.4: 23, 35, 253, 182 (116 fixed, 66 declined) and 16, the same as `claude.html`. The setup facts are unchanged since T17.
    - Owner, 2026-12-09: the home teaser says "the same steps" with the page's Review note (option A). The plugins reason is draft 1, from the owner's words.
    - The counted line says "The work from 2021 and 2022 … is left out", because #9 was merged in 2022. The results are typed in `claude.ts`: plan 3.3 has no Claude results type, and `Stat.value` is text.
    - For the owner, in #42: probes 16 (plan 3.4, tables only) or 19, and the counted line's wording.
    - Carried to T20: the five page descriptions in `site.ts` are placeholders. Test 19 lists them.

- [x] **T18b — Add the four new Claude setup parts**
  - Refs: spec 6.1.6 (the setup table); plan 3.3 (`SetupPart`), plan 3.4 (`claude.ts`)
  - Depends on: T18
  - Done when:
    - The Claude page shows Project safety rules, Design rules, Session limits and GitHub policy in the spec's order, each with its decision, reason, drawing and extract, as in `claude.html`.
    - The Plugins part shows frontend-design as turned on only in React projects.
    - The four new extracts are marked `approved: false`.
    - Each new drawing plays once on view, and shows its final state with reduced motion.
    - The page checks pass for the whole page.
    - The pull request has the wording table, and lists each new extract for the owner to check.
  - Verify: `npm run typecheck && npm run lint && npm test && npm run build && npm run e2e && npm run lighthouse`
  - Notes:
    - Evidence: pull request #44. Owner, 2026-12-09: spec 6.1.6's four rows and the React-only plugin; plan 3.3 drawings `safety`, `frames`, `meter` and `checks` (`safety` reuses the Reviewers' boxes, so `setupDrawings.sees` has `yes` and `no`).
    - Owner, 2026-12-09: test 19 allows `[PLACEHOLDER: what is missing]` once, in `claude.ts` only: the Design rules example (plan 3.4, plan 7.2).
    - Owner, 2026-12-09: GitHub policy shows main's four required checks. Four wording changes after the reviews differ from the mock-up; the table is in the pull request.
    - The four new extracts wait for the owner's approval in T21.
    - Owner, 2026-12-09: the whole page's wording was reviewed and changed; the opening quotes the results' counts, and a test keeps them equal. The table is in the pull request.

- [x] **T19 — Build the not-found page**
  - Refs: spec 6.1.7 item 4, spec 6.5 items 5 and 6; plan 3.5 (unknown addresses), plan 3.6
  - Depends on: T10
  - Done when:
    - The page matches `not-found.html`: the 0 of 404 is the target, and the arrow lands in the outer ring, clear of the menu bar and both 4s at every width.
    - After hydration, the page shows the address the reader asked for. It links to the home page and the three other pages.
    - Test 5 passes, and the page checks pass for this page.
  - Verify: `npm run typecheck && npm run lint && npm test && npm run build && npm run e2e && npm run lighthouse`
  - Notes:
    - Owner, 2026-12-09: plan 3.1 adds `MissedTarget`, and plan 3.4's `site.ts` holds the not-found page's text.
    - `BullseyeTarget` has a `landing` option: `centre` (the home title, the default) or `outerRing`. The 0's centre is fixed at 0.342 em and 0.455 em for the self-hosted Geist 600; `e2e/not-found.spec.ts` checks it at six widths.
    - The address is shown percent-encoded, as the browser sends it. Only the digits of the 404 shoot again on hover, as on the home title (the mock-up used the whole row).
    - Carried forward: the not-found description placeholder to T20; the page's draft wording, including "Three projects", to the owner's review in T21.
    - Evidence: pull request #45.

- [x] **T20 — Add the link-preview images**
  - Refs: spec 6.6 (search and sharing); plan 3.5 (link previews)
  - Depends on: T12, T14, T16, T18
  - Done when:
    - `scripts/og-images.mjs` makes one 1200 by 630 PNG for each page. The images are committed.
    - Each page has `og:title`, `og:description`, `og:image` and `og:url`, with full addresses.
    - Test 1 passes in full.
  - Verify: `node scripts/og-images.mjs && npm run build && npm run e2e && npm run lighthouse`
  - Notes:
    - Evidence: pull request #46. Owner, 2026-12-09: the five page descriptions; plan 3.4's `site.ts` row; plan 3.5 adds `og:type`, `og:image:width`, `og:image:height`, `og:image:alt` and `twitter:card`; a square crop that cuts the image's words is accepted.
    - `site.ts` gives each of the four pages a `preview`: its address, its image and the heading the image shows. The not-found page has none: plan 7.2's test 1 covers the four pages only.
    - `scripts/og-images.mjs` makes the images into `public/og/` from the light theme, the Geist files in `node_modules` and the home title's target. A second run gives the same bytes. Run it again when a heading changes: CI cannot compare the images, because Linux draws text differently.
    - Each image shows the OB mark, the name and the page's heading. The home heading is the job title, and a unit test keeps them equal.
    - Owner, 2026-12-09: signed off the images' look.

## Phase 4 — Release check

Goal: The release branch is complete, current and signed off by the owner.
Base branch: release/redesign

- [ ] **T21 — Check the release**
  - Refs: spec 6.1.2 rule 4, spec 6.1.5 items 2 and 5, spec 6.1.6 items 3, 5 and 6, spec 6.1.8 item 7, spec 6.5 item 7, spec 9; plan 3.7, plan 6, plan 8.2, plan 8.4 steps 1 and 2
  - Depends on: T4, T5, T18b, T19, T20
  - Done when:
    - Every package is on its current version, apart from TypeScript (plan 3.5), and `npm audit` finds no high or critical vulnerability.
    - The owner has signed off the look and the wording of every page, approved every extract, approved the case-study results and the Claude numbers with how each was counted, and confirmed that no page holds confidential employer information.
    - `npm run release-check` passes: tests 19 and 21. LinkedIn is checked by hand.
    - The README matches the finished site.
    - The `e2e:live` script runs test 22 against the live address, ready for T22.
    - Every test in plan section 7.2, except 22, passes on the release branch.
  - Verify: `npm ci && npm run typecheck && npm run lint && npm run format:check && npm run spell && npm test && npm run build && npm run e2e && npm run lighthouse && npm run release-check && npm outdated`
  - Notes:
    - From T13 (owner, 2026-12-07): finish the Logistics UK wording with the owner's answers, listed in pull request #30: his role in each project, who uses each product, whether the deadlines were met, what the AI does in the PCN microservice, which old systems were switched off, whether Dapper is the standard, and his proudest project. A measured result needs a spec 6.1.3 change first.
    - From T14 (owner, 2026-12-07): check the PageSuite wording, listed in pull request #31: whether PageSuite still works with publishers around the world (the lead is in the present tense), what the owner did to move developers to the latest .NET, and the real name of "the HTML5 PDF reader".
    - Owner, 2026-12-15: the Logistics UK answers (spec 6.1.3) and the PageSuite answers (spec 6.1.3a), added to `experience.ts`. The PageSuite lead stays: the owner confirmed it is true. Unanswered, so unchanged: who uses each product, and the proudest project. Left out as confidential: a bonus, redundancies and the plans for 2027.
    - Owner, 2026-12-15: approved the ten extracts, the twelve case-study results and the five Claude numbers with how each was counted; the not-found Projects line "…and two from earlier on"; and five proofreading fixes (curly apostrophes, "MSTest", "used in", the marketing-site line, "plan limit"), with spec 6.1.2 rule 5 and the skills table to match.
    - Owner, 2026-12-15: signed off the look and the wording of every page, in both themes, at phone and desktop width; confirmed no page holds confidential employer information; checked the LinkedIn link by hand.
    - `claude.test.ts` now pins the text of each approved extract, in place of the test that no extract was approved. `npm outdated` lists only TypeScript (plan 3.5), so it exits 1. `npm audit` finds 0 vulnerabilities.
    - Firefox cannot start on this PC, so the owner left it to CI: tests 1 to 6 and the console check run in Firefox only in the `e2e` job, which `release/**` requires. Owner, 2026-12-15: "than ever" dropped from the PCN line, to match spec 6.1.3.
    - Carried forward: `npm run e2e:live` (test 22, `playwright.live.config.ts`) runs in T22 after the deploy. It fails against the old site today, as expected.

## Phase 5 — Release

Goal: The new site is live, and the old deployment is gone.

- [ ] **T22 — Release the new site**
  - Refs: spec 6.1.7 item 5, spec 6.1.8 item 5, spec 6.2, spec 9; plan 8.4 steps 3 to 5
  - Depends on: T21
  - Done when:
    - The owner has changed the Pages source to "GitHub Actions", and the release pull request has merged straight after, as plan section 8.4 says.
    - `release-check` passed on the release pull request, and `deploy.yml` has published the site.
    - Test 22 passes against the live site.
  - Verify: `npm run e2e:live` (test 22)
  - Notes: This task's pull request is the release pull request itself, from `release/redesign` into `main`. Test 22 can pass only after the merge, so a small follow-up pull request into `main` ticks the task.

- [ ] **T23 — Remove the old deployment**
  - Refs: spec 4.1 defect 8, spec 6.1.8 item 6; plan 6 (deployment, dependencies), plan 8.4 step 6
  - Depends on: T22, and a few days with no problem on the live site
  - Done when:
    - With the owner's approval, the `gh-pages` branch is deleted.
    - The owner has deleted the old `TOKEN`, `USERNAME` and `EMAIL` repository secrets, and turned on Dependabot security updates and grouped security updates.
    - Dependabot opened no pull request into `main` before the release merged.
    - The live site still works.
  - Verify: `git ls-remote --heads origin gh-pages` prints nothing, `gh secret list` shows none of the three secrets, `gh api repos/OllieRumbol/portfolio/automated-security-fixes` shows `enabled: true`, `gh pr list --author app/dependabot --state all` shows no pull request created before the release merge, and `npm run e2e:live` passes.
  - Notes:

---

## Blocked

None. `release/redesign` was created from `main` on 2026-11-29.
