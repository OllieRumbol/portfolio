// Test 19: the content is ready to publish (plan section 7.2; spec sections 6.1.2, rule 4,
// and 6.1.6, items 4 and 6). It runs in `npm run release-check`, not in `npm test` or
// `npm run e2e`, because it fails while the content is unfinished (plan section 8.2).
// Each test lists everything that is left in one failure, so one run shows all of it.
import { globSync, readFileSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { setupParts } from "../../src/content/claude.ts";

const root = path.join(import.meta.dirname, "../..");

// The files the placeholder unit test checks: the content and the pages' own text.
const contentFiles = globSync(["src/content/*.ts", "src/pages/**/*.tsx"], {
  cwd: root,
}).filter((file) => !/\.test\.tsx?$/.test(file));

test("the owner has approved every Claude extract (test 19)", () => {
  const unapproved = setupParts.flatMap((part) =>
    part.extract && !part.extract.approved
      ? [`${part.title}: "${part.extract.text}" (${part.extract.source})`]
      : [],
  );

  expect(unapproved, "Extracts the owner has not approved").toEqual([]);
});

// The Design rules drawing shows the agreed form as an example. It is not missing content,
// so this one text, once, in this one file is allowed (the owner's choice on 2026-12-09).
const example = {
  file: path.join("src", "content", "claude.ts"),
  text: "[PLACEHOLDER: what is missing]",
};

test("no placeholder is left in the content (test 19)", () => {
  const placeholders: string[] = [];
  let examplesAllowed = 1;
  for (const file of contentFiles) {
    const lines = readFileSync(path.join(root, file), "utf8").split(/\r?\n/);
    lines.forEach((line, index) => {
      for (const [placeholder] of line.matchAll(/\[PLACEHOLDER[^\]\n]*\]?/g)) {
        const isExample =
          path.normalize(file) === example.file && placeholder === example.text;
        if (isExample && examplesAllowed > 0) {
          examplesAllowed -= 1;
          continue;
        }
        placeholders.push(`${file}:${index + 1}: ${placeholder}`);
      }
    });
  }

  expect(contentFiles.length).toBeGreaterThan(0);
  expect(placeholders, "Placeholders left in the content").toEqual([]);
});

test("the Claude page shows when it was last updated (test 19)", async ({
  page,
}) => {
  await page.goto("claude/");
  const lastUpdated = page
    .locator("main > header dl > div")
    .filter({ has: page.locator("dt", { hasText: /^Last updated$/ }) })
    .locator("dd");

  await expect(lastUpdated).toHaveText(/^\d{1,2} [A-Z][a-z]+ \d{4}$/);
});
