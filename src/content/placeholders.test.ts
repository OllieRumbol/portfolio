import { describe, expect, it } from "vitest";

// Missing content is written as [PLACEHOLDER: what is missing] (plan section 3.4), so the
// release check (test 19) can find every one. Any other spelling, such as
// "[Placeholder: ...]", fails here.
const files = import.meta.glob<string>(
  ["../content/*.ts", "../pages/**/*.tsx", "!**/*.test.ts", "!**/*.test.tsx"],
  { query: "?raw", import: "default", eager: true },
);

describe("placeholders", () => {
  it.each(Object.entries(files))(
    "%s writes each one in the agreed form",
    (_, text) => {
      const everyMention = text.match(/placeholder/gi) ?? [];
      const agreedForm = text.match(/\[PLACEHOLDER: [^\]\n]+\]/g) ?? [];

      expect(agreedForm).toHaveLength(everyMention.length);
    },
  );
});
