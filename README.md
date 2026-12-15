# Portfolio

The portfolio site of Oliver Bourne. It covers his work history and qualifications, his personal projects and skills, and how he works with Claude.

Live site: <https://ollierumbol.github.io/portfolio/>

## Documents

| Document                                       | What it holds                                                                                   |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| [`docs/spec.md`](docs/spec.md)                 | What the site must do, and why                                                                  |
| [`docs/plan.md`](docs/plan.md)                 | How it is built, and why                                                                        |
| [`docs/tasks.md`](docs/tasks.md)               | The order of work, and its progress                                                             |
| [`docs/adr/`](docs/adr/)                       | The decision records                                                                            |
| [`docs/design/mockups/`](docs/design/mockups/) | The design. `docs/plan.md`, section 3.2, says which files are approved. Open them in a browser. |

## How it is built

- [React Router](https://reactrouter.com/) 8 in framework mode builds each page into its own HTML file, so each page has its own address, title and description, which link previews and search results show. GitHub Pages serves the files. [ADR 0001](docs/adr/0001-pre-rendered-pages-on-github-pages.md) explains why.
- [React](https://react.dev/) 19, with the [React Compiler](https://react.dev/learn/react-compiler).
- [TypeScript](https://www.typescriptlang.org/) 6.0. Version 7 is out, but `typescript-eslint` does not support it yet.
- The text of the site is typed data in `src/content/`.
- Each page's link-preview image is a PNG in `public/og/`, made by `scripts/og-images.mjs`. Run `node scripts/og-images.mjs` again when a page's heading changes, and commit the images.

## Run it locally

You need Node.js 26, the version in `.nvmrc`.

1. Install the packages:

   ```bash
   npm ci
   ```

2. Start the development server:

   ```bash
   npm run dev
   ```

3. Open <http://localhost:5173/portfolio/>.

To see the built site as GitHub Pages serves it, build it and serve it with `scripts/serve-pages.mjs`. Then open <http://localhost:4173/portfolio/>.

```bash
npm run build
node scripts/serve-pages.mjs
```

## Test it

Before the first end-to-end test, install the browsers for Playwright:

```bash
npx playwright install chromium firefox webkit
```

If Playwright's Firefox does not start on your machine, run the other two browsers with `npx playwright test --project=chromium --project=webkit`. The `e2e` job in CI runs all three.

| Command                        | What it does                                                                                                                                                                                                                                                                                           |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run typecheck`            | Type checks the site, the end-to-end tests and the TypeScript config files                                                                                                                                                                                                                             |
| `npm run lint`                 | Runs ESLint. Any warning fails.                                                                                                                                                                                                                                                                        |
| `npm run format:check`         | Checks the formatting. `npm run format` fixes it.                                                                                                                                                                                                                                                      |
| `npm run spell`                | Checks the spelling of the content and this README in British English                                                                                                                                                                                                                                  |
| `npm test`                     | Runs the unit and component tests                                                                                                                                                                                                                                                                      |
| `npm run build`                | Builds the site into `build/client`                                                                                                                                                                                                                                                                    |
| `npm run e2e`                  | Runs the end-to-end tests against the built site. Build first. All of them run in Chromium; the page tests also run in Firefox and WebKit. Axe checks accessibility, and the layout check runs at ten widths.                                                                                          |
| `npm run lighthouse`           | Checks the performance score of every page with Lighthouse: mobile profile, median of 5 runs, at least 90. Build first. It needs Google Chrome or Chromium.                                                                                                                                            |
| `npm run release-check`        | Runs the tests for a release: every external link responds (LinkedIn blocks automated requests, so it is checked by hand), the owner has approved every Claude extract, no placeholder is left, and the Claude page has a "Last updated" date (test 19). Build first. It needs an internet connection. |
| `npm run e2e:live`             | After a release, checks the live site (test 22): each page returns 200 with its own preview tags, and the old address `#/projects` opens the Projects page. It needs no build, but it needs an internet connection.                                                                                    |
| `npm audit --audit-level=high` | Fails on a package with a known high or critical vulnerability                                                                                                                                                                                                                                         |

The end-to-end tests and Lighthouse serve the built site with `scripts/serve-pages.mjs`. It follows GitHub Pages' rules: a folder serves its `index.html`, and an unknown address serves `404.html`.

### Continuous integration

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every pull request into `main` or a release branch, and on every push to them. It has four jobs:

| Job             | What it runs                                                                   |
| --------------- | ------------------------------------------------------------------------------ |
| `checks`        | Type check, lint, format check, spell check, unit tests, build and `npm audit` |
| `e2e`           | The end-to-end tests                                                           |
| `lighthouse`    | The performance check                                                          |
| `release-check` | The release tests. It runs only on pull requests into `main`.                  |

## Branches

- `main` is the live site.
- A release has its own branch from `main`, for example `release/redesign`.
- Each task in `docs/tasks.md` is a branch named `task/<id>-<short-name>` from the release branch. Its pull request merges into the release branch.
- One pull request merges the release branch into `main`.

Rulesets protect `main` and every `release/` branch:

- A change needs a pull request. No approval is needed, so the owner can merge his own work.
- A pull request into a release branch merges only when `checks`, `e2e` and `lighthouse` pass. A pull request into `main` also needs `release-check`.
- Nobody can bypass the rules, and nobody can force push.
- `main` cannot be deleted. A finished release branch can be deleted.

## Deployment

[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) deploys the site with GitHub's Pages actions:

1. It runs on every push to `main`, and on nothing else.
2. It builds the site and uploads `build/client`.
3. It deploys the upload. If the build fails, the deploy does not run, and the live site does not change.

The workflow uses GitHub's built-in permissions, not a personal access token.

To undo a change, revert it or fix it in a pull request into `main`. The merge deploys the site again.

## Licence

The code is under the MIT licence, in [`LICENSE`](LICENSE).

The licence covers the code only. The text of the site, the testimonials and the design are not covered. They stay all rights reserved.
