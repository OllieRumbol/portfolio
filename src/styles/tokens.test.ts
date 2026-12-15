import { describe, expect, it } from "vitest";
import tokensCss from "@/styles/tokens.css?raw";

// Test 10 (plan section 7.2): every text and background pair has a contrast ratio of at
// least 4.5, the WCAG 2.2 AA level for normal text (spec section 6.6), in both themes.

function readBlock(css: string, selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  if (start === -1) throw new Error(`No ${selector} block in tokens.css`);

  const body = css.slice(css.indexOf("{", start) + 1, css.indexOf("}", start));
  const colours: Record<string, string> = {};
  for (const [, name, value] of body.matchAll(
    /--([\w-]+):\s*(#[0-9a-f]{6});/gi,
  )) {
    colours[name] = value.toLowerCase();
  }
  return colours;
}

// WCAG 2.2 relative luminance and contrast ratio.
function luminance(hex: string): number {
  const channels = [1, 3, 5].map(
    (i) => parseInt(hex.slice(i, i + 2), 16) / 255,
  );
  const [r, g, b] = channels.map((c) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

const light = readBlock(tokensCss, ":root");
const dark = { ...light, ...readBlock(tokensCss, ':root[data-theme="dark"]') };

// [text, background]
const pairs = [
  ["ink", "bg"],
  ["ink", "surface"],
  ["ink", "raised"],
  ["muted", "bg"],
  ["muted", "surface"],
  ["muted", "raised"],
  ["green", "bg"],
  ["green", "surface"],
  ["green-on-soft", "green-soft"],
  ["ink", "green-soft"],
  ["muted", "green-soft"],
  ["on-green", "green"],
  ["term-ink", "term-bg"],
  ["term-ok", "term-bg"],
  ["term-error", "term-bg"],
];

describe("colour contrast (test 10)", () => {
  for (const [themeName, colours] of [
    ["light", light],
    ["dark", dark],
  ] as const) {
    it.each(pairs)(
      `${themeName}: --%s on --%s is at least 4.5`,
      (text, background) => {
        expect(colours[text], `--${text}`).toBeDefined();
        expect(colours[background], `--${background}`).toBeDefined();

        expect(
          contrast(colours[text], colours[background]),
        ).toBeGreaterThanOrEqual(4.5);
      },
    );
  }

  it("checks the known example: the approved green on pale green is under 4.5", () => {
    // Plan section 3.5 gives 4.36, which is why --green-on-soft exists.
    expect(contrast("#15803d", "#e3f3e8")).toBeCloseTo(4.36, 2);
  });
});
