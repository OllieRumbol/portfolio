// Makes the link-preview images: one 1200 by 630 PNG for each page with a preview, in
// public/og/ (spec section 6.6, "search and sharing"; plan section 3.5, "Link previews").
// The images are committed. Run this again when a page's heading changes, or the look.
// Usage: node scripts/og-images.mjs
//
// Each image shows the OB mark, the owner's name, the page's heading and the home title's
// target. The card a site draws under the image already shows the page's title and
// description, so the image does not repeat them.

import { mkdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { chromium } from "@playwright/test";
import { pages } from "../src/content/site.ts";
import { profile } from "../src/content/profile.ts";

const root = join(import.meta.dirname, "..");
const size = { width: 1200, height: 630 };

// The site's own font, built into the page, so the image does not depend on the fonts
// installed on this machine.
async function fontFace(weight) {
  const file = join(
    root,
    "node_modules/@fontsource/geist/files",
    `geist-latin-${weight}-normal.woff2`,
  );
  const data = (await readFile(file)).toString("base64");
  return `@font-face { font-family: Geist; font-weight: ${weight}; src: url(data:font/woff2;base64,${data}) format("woff2"); }`;
}

// The content is the site's own, but it is still written into HTML, so it is escaped.
function escape(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

// The light theme's colours, from src/styles/tokens.css (plan section 3.6).
function template(fonts, heading) {
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<style>
  ${fonts}
  * { box-sizing: border-box; margin: 0; }
  body { width: ${size.width}px; height: ${size.height}px; overflow: hidden; background: #f4f6f3; color: #0c1410; font-family: Geist, sans-serif; }
  .card { position: absolute; inset: 40px; overflow: hidden; padding: 64px 72px; border: 1px solid #e2e6e1; border-radius: 32px; background: #ffffff; }
  .name { display: flex; align-items: center; gap: 18px; font-size: 34px; font-weight: 600; letter-spacing: -0.02em; }
  .mark { width: 60px; height: 60px; }
  h1 { max-width: 640px; margin-top: 96px; font-size: 84px; font-weight: 600; letter-spacing: -0.045em; line-height: 1.04; }
  .target { position: absolute; top: 50%; right: -60px; width: 560px; height: 560px; transform: translateY(-50%); }
  .ring { fill: none; stroke: #15803d; stroke-width: 2; }
</style>
</head>
<body>
  <div class="card">
    <p class="name">
      <svg class="mark" viewBox="0 0 26 26" aria-hidden="true">
        <rect width="26" height="26" rx="8" fill="#15803d"/>
        <text x="13" y="13" fill="#ffffff" font-family="Geist" font-size="12.8" font-weight="700" text-anchor="middle" dominant-baseline="central">OB</text>
      </svg>
      ${escape(profile.name)}
    </p>
    <h1>${escape(heading)}</h1>
    <svg class="target" viewBox="0 0 300 300" aria-hidden="true">
      <circle class="ring" cx="150" cy="150" r="118" opacity="0.1"/>
      <circle class="ring" cx="150" cy="150" r="88" opacity="0.17"/>
      <circle class="ring" cx="150" cy="150" r="58" opacity="0.28"/>
      <circle cx="150" cy="150" r="7" fill="#15803d"/>
      <g transform="translate(150 150) rotate(-38) scale(1.9)">
        <line x1="8" y1="0" x2="66" y2="0" stroke="#0c1410" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M0 0 L11 -4.2 L9 0 L11 4.2 Z" fill="#0c1410"/>
        <path d="M48 -1 L54 -7 L66 -7 L60 -1 Z" fill="#15803d" stroke="#ffffff" stroke-width="0.6"/>
        <path d="M48 1 L54 7 L66 7 L60 1 Z" fill="#15803d" stroke="#ffffff" stroke-width="0.6"/>
        <line x1="66" y1="-2.4" x2="66" y2="2.4" stroke="#0c1410" stroke-width="2.4" stroke-linecap="round"/>
      </g>
    </svg>
  </div>
</body>
</html>`;
}

const fonts = (await Promise.all([600, 700].map(fontFace))).join("\n");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: size, deviceScaleFactor: 1 });

for (const { preview } of Object.values(pages)) {
  if (!preview) {
    continue;
  }

  await page.setContent(template(fonts, preview.heading));
  // This runs in the browser. It is a string because this file is linted as Node code.
  await page.evaluate("document.fonts.ready.then(() => true)");

  const file = join(root, "public", preview.image);
  await mkdir(dirname(file), { recursive: true });
  await page.screenshot({ path: file, type: "png" });
  console.log(`Made ${preview.image}`);
}

await browser.close();
