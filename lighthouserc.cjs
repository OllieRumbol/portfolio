// Lighthouse CI settings for test 13 (plan section 7.2, spec section 6.6 performance).
// Run `npm run build` first. `npm run lighthouse` then measures the built site.
const port = 4175;
const base = `http://localhost:${port}/portfolio/`;

module.exports = {
  ci: {
    collect: {
      // The same server as the end-to-end tests, with GitHub Pages' rules (plan section 7.1).
      startServerCommand: `node scripts/serve-pages.mjs ${port}`,
      startServerReadyPattern: "Serving",
      // Every page, as in e2e/everyPage.ts. A new page is added in both places.
      // Lighthouse uses its mobile profile unless told otherwise.
      url: [base, `${base}experience/`, `${base}projects/`, `${base}claude/`],
      // One run can be slow by chance, so the score is the median of 3 runs.
      numberOfRuns: 3,
    },
    assert: {
      assertions: {
        "categories:performance": [
          "error",
          { minScore: 0.9, aggregationMethod: "median" },
        ],
      },
    },
  },
};
