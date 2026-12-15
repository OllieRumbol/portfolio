# 1. Pre-rendered pages on GitHub Pages

Status: Accepted by the owner on 2026-11-18, with the plan

Plan section 1.1 records the choice and the options. This record explains why, what T2 proved, and what it costs.

## Context

- The site is served by GitHub Pages at `https://ollierumbol.github.io/portfolio/` (spec section 5.1). GitHub Pages serves static files only, with no server code and no rewrite rules.
- Each page must have its own address, title, description and link preview, and the address must work when it is opened directly or shared (spec section 6.1.7, item 1).
- When JavaScript is slow or fails, the reader must still see the text and links of the page (spec section 6.7).
- The old site used hash addresses, such as `#/aboutMe`, and old links must not show a blank page (spec section 6.1.7, item 5).
- The owner's other sites use Vite and React Router.

## Decision

The site uses React Router 8 in framework mode, with `ssr: false` and `prerender` (`react-router.config.ts`). The build writes one complete HTML file for each page. React then takes over in the browser.

- **Addresses.** `basename` and Vite's `base` are both `/portfolio/`. React Router's `basename` does not set the address of the built scripts, so Vite's `base` is needed as well (plan section 2).
- **Where the pages go.** React Router writes each pre-rendered page under the basename, for example `build/client/portfolio/experience/index.html`. Vite writes the scripts to `build/client/assets`. GitHub Pages serves the `build/client` folder itself at `/portfolio/`, so the `buildEnd` hook moves the pages up one folder. This was found in T2, with React Router 8.5.3 (`@react-router/dev`, `dist/vite.js`, `createRouteRequest`, and the build log).
- **Unknown addresses.** A catch-all route renders "Page not found". It is pre-rendered at `/404`, and the `buildEnd` hook renames it to `404.html`. GitHub Pages serves that file, with the status 404, for any address that has no file. In the browser, the unknown address matches the same catch-all route, so the page hydrates with no mismatch.
- **Old addresses.** A small script in the `<head>` of every page acts only at the home page's address. It moves `#/aboutMe` to Experience and `#/projects` to Projects, and removes any other `#/` address. A script is the only way, because the browser never sends the part after `#` to the server.

### Options rejected

| Option | Why it was rejected |
| --- | --- |
| Next.js with static export | A second framework for the owner's sites, and heavier than the site needs. Its server features are unused on GitHub Pages. |
| A Vite single-page app with hash addresses, as on the JWT Validator site | Every page would share one link preview, and nothing would be readable without JavaScript. The JWT Validator site accepted those limits. This spec does not. |
| Hand-written HTML, as in the mock-ups | Repeated markup on every page, with no components and no type checking. The owner's React rules ask for React and TypeScript. |

## Consequences

- Each page is its own HTML file, served with the status 200, with its own title and description. Link previews can differ per page.
- The text of each page is in its HTML, so it is readable before, or without, JavaScript.
- The build depends on React Router's pre-rendering and on the `buildEnd` hook that moves the pages. If a React Router update changes where it writes the pages, the hook fails or the end-to-end tests fail. `scripts/serve-pages.mjs` copies GitHub Pages' rules so that the tests prove the layout locally. Test 22 checks the live site at the release.
- `vite preview` does not follow GitHub Pages' rules, so the end-to-end tests use `scripts/serve-pages.mjs` instead.
- A new page needs a route in `src/routes.ts` and its address in `prerender`.
- The old-address script stays for good, because old links stay in bookmarks and other sites.
- If React Router's pre-rendering stops meeting these needs, the fallback is the hand-written HTML option above: one HTML file per page, built from the mock-ups. That change needs a new decision record that replaces this one.
