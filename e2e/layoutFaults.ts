// The layout check (plan section 7.1, test 8). It walks every element on the page and
// reports the faults the design work looked for:
//   - overlap: two neighbouring elements that cover each other
//   - text overflow: text that runs out of its box
//   - uneven row: cards side by side with different heights (plan section 3.6)
//   - wrapped button and wrapped label: a button or a short label on more than one line
//     (plan section 3.6, "Buttons never wrap. Short labels never wrap.")
//   - side margin: content closer to the window edge than the side padding
//   - sideways scroll: a page wider than the window (spec section 6.5, item 8)
import type { Locator, Page } from "@playwright/test";

export const faultKinds = [
  "overlap",
  "text overflow",
  "uneven row",
  "wrapped button",
  "wrapped label",
  "side margin",
  "sideways scroll",
] as const;

export type FaultKind = (typeof faultKinds)[number];

export type LayoutFault = { kind: FaultKind; where: string; detail: string };

// The side padding in base.css (--side-padding), which the mock-ups use too.
export const sideMargin = 20;

// Every fault on the page as it is now. Playwright sends this function to the browser, so
// it uses nothing from outside its own body.
export function findLayoutFaults(margin: number): LayoutFault[] {
  const faults: LayoutFault[] = [];
  // Half a pixel, for sizes that the browser rounds.
  const slack = 0.5;

  type Box = { left: number; top: number; right: number; bottom: number };

  function describe(element: Element) {
    const id = element.id ? `#${element.id}` : "";
    const firstClass = element.getAttribute("class")?.split(/\s+/)[0];
    const className = firstClass ? `.${firstClass}` : "";
    const text = (element.textContent ?? "").replace(/\s+/g, " ").trim();
    const shortText = text.length > 40 ? `${text.slice(0, 40)}…` : text;
    return `${element.localName}${id}${className}${shortText ? ` "${shortText}"` : ""}`;
  }

  function round(value: number) {
    return Math.round(value * 10) / 10;
  }

  // The part of a box that is not cut off by an ancestor that clips its content, such as
  // a scrolling strip or a screen-reader-only label. Null when nothing of it shows.
  function shownPart(box: Box, element: Element): Box | null {
    // A DOMRect keeps its sides on its prototype, so spreading it would copy nothing.
    const part = {
      left: box.left,
      top: box.top,
      right: box.right,
      bottom: box.bottom,
    };
    for (
      let ancestor = element.parentElement;
      ancestor && ancestor !== document.body;
      ancestor = ancestor.parentElement
    ) {
      const style = getComputedStyle(ancestor);
      const clips =
        style.overflowX !== "visible" ||
        style.overflowY !== "visible" ||
        style.clipPath !== "none";
      if (!clips) continue;

      const edge = ancestor.getBoundingClientRect();
      part.left = Math.max(part.left, edge.left);
      part.top = Math.max(part.top, edge.top);
      part.right = Math.min(part.right, edge.right);
      part.bottom = Math.min(part.bottom, edge.bottom);
    }
    const shows = part.right - part.left > 1 && part.bottom - part.top > 1;
    return shows ? part : null;
  }

  // An element of a pixel or less, or one that an ancestor cuts off completely.
  function isClippedAway(element: Element) {
    return shownPart(element.getBoundingClientRect(), element) === null;
  }

  function isShown(element: Element) {
    return element.checkVisibility({
      visibilityProperty: true,
      opacityProperty: true,
    });
  }

  // The parts of a drawing are not checked one by one: a drawing is one picture.
  function isInsideDrawing(element: Element) {
    return element instanceof SVGElement && element.localName !== "svg";
  }

  function isInline(element: Element) {
    return getComputedStyle(element).display === "inline";
  }

  // A block in the flow of the page. A box placed on top of another on purpose is
  // positioned, and words inside a line are inline.
  function isBlockInFlow(element: Element) {
    const style = getComputedStyle(element);
    return (
      style.position !== "absolute" &&
      style.position !== "fixed" &&
      style.display !== "contents" &&
      style.display !== "inline"
    );
  }

  // A box with rounded corners and a background or border, such as a card, chip or badge.
  // A full-width band, such as the top bar, has no corners.
  function isRoundedBox(element: Element) {
    const style = getComputedStyle(element);
    const hasBackground = style.backgroundColor !== "rgba(0, 0, 0, 0)";
    const hasBorder =
      parseFloat(style.borderTopWidth) > 0 && style.borderTopStyle !== "none";
    return (
      parseFloat(style.borderTopLeftRadius) > 0 && (hasBackground || hasBorder)
    );
  }

  // A card: a rounded box with corners of at least 16 px, the card radii in plan section
  // 3.6. A pill or a circle is not a card.
  function isCard(element: Element) {
    const box = element.getBoundingClientRect();
    const radius = parseFloat(getComputedStyle(element).borderTopLeftRadius);
    const isRound = radius >= Math.min(box.width, box.height) / 2 - slack;
    return isRoundedBox(element) && radius >= 16 && !isRound;
  }

  // A box the reader sees as a thing of its own: a picture, a control or a rounded box.
  function isVisibleBox(element: Element) {
    const isPictureOrControl = element.matches(
      "img, svg, video, canvas, iframe, input, select, textarea",
    );
    return isPictureOrControl || isRoundedBox(element);
  }

  // The nearest element around the text that is not inline: the box the text must fit.
  function textBox(text: Text) {
    let element = text.parentElement;
    while (element && isInline(element)) {
      element = element.parentElement;
    }
    return element;
  }

  // Groups boxes into lines: two boxes are on one line when their middles are level.
  function countLines(boxes: Box[]) {
    const middles: number[] = [];
    for (const box of boxes) {
      const middle = (box.top + box.bottom) / 2;
      const height = box.bottom - box.top;
      if (!middles.some((seen) => Math.abs(seen - middle) < height / 2)) {
        middles.push(middle);
      }
    }
    return middles.length;
  }

  // 1. The elements the reader can see, outside drawings. Text for screen readers only is
  // cut to a pixel, so it does not count.
  const elements = [...document.body.querySelectorAll("*")].filter(
    (element) =>
      !isInsideDrawing(element) &&
      !element.matches("script, style, template, noscript") &&
      isShown(element) &&
      !isClippedAway(element),
  );

  // 2. Every piece of text the reader can see, with the boxes of its lines.
  type ShownText = { owner: Element; lines: Box[] };
  const texts: ShownText[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node as Text;
    if (!text.data.trim()) continue;
    const owner = textBox(text);
    if (!owner || !elements.includes(owner)) continue;

    const range = document.createRange();
    range.selectNodeContents(text);
    const lines = [...range.getClientRects()].filter(
      (line) => line.width > 0 && line.height > 0,
    );
    if (lines.length > 0) texts.push({ owner, lines });
  }

  // 3. Sideways scroll.
  const page = document.documentElement;
  if (page.scrollWidth > page.clientWidth) {
    faults.push({
      kind: "sideways scroll",
      where: "the page",
      detail: `${page.scrollWidth} px wide in a ${page.clientWidth} px window`,
    });
  }

  // 4. Text that runs out of its box, sideways. A letter may reach up to a pixel past its
  // box, as tight letter spacing makes it do.
  for (const { owner, lines } of texts) {
    const edge = owner.getBoundingClientRect();
    const outside = lines.find(
      (line) => line.left < edge.left - 1 || line.right > edge.right + 1,
    );
    if (outside) {
      faults.push({
        kind: "text overflow",
        where: describe(owner),
        detail: `text from ${round(outside.left)} to ${round(outside.right)} px, box from ${round(edge.left)} to ${round(edge.right)} px`,
      });
    }
  }

  // 5. Content closer to the window edge than the side margin.
  const windowWidth = page.clientWidth;
  const tooClose = new Map<Element, Box>();
  const content: { owner: Element; box: Box }[] = [
    ...texts.flatMap(({ owner, lines }) =>
      lines.map((box) => ({ owner, box })),
    ),
    ...elements
      .filter(isVisibleBox)
      .map((owner) => ({ owner, box: owner.getBoundingClientRect() })),
  ];
  for (const { owner, box } of content) {
    const part = shownPart(box, owner);
    if (!part || tooClose.has(owner)) continue;
    if (
      part.left < margin - slack ||
      part.right > windowWidth - margin + slack
    ) {
      tooClose.set(owner, part);
    }
  }
  for (const [owner, part] of tooClose) {
    faults.push({
      kind: "side margin",
      where: describe(owner),
      detail: `from ${round(part.left)} to ${round(part.right)} px in a ${windowWidth} px window; the margin is ${margin} px`,
    });
  }

  // 6. Neighbouring blocks that cover each other.
  for (const parent of elements) {
    const children = [...parent.children].filter(
      (child) => elements.includes(child) && isBlockInFlow(child),
    );
    for (let first = 0; first < children.length; first += 1) {
      for (let second = first + 1; second < children.length; second += 1) {
        const a = children[first].getBoundingClientRect();
        const b = children[second].getBoundingClientRect();
        const across = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const down = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (across > 1 && down > 1) {
          faults.push({
            kind: "overlap",
            where: `${describe(children[first])} and ${describe(children[second])}`,
            detail: `they share ${round(across)} × ${round(down)} px`,
          });
        }
      }
    }
  }

  // 7. Cards side by side with different heights. Cards that start at the same height in
  // one grid or flex box form a row.
  for (const parent of elements) {
    const display = getComputedStyle(parent).display;
    if (!display.includes("grid") && !display.includes("flex")) continue;

    const cards = [...parent.children].filter(
      (child) =>
        elements.includes(child) && isBlockInFlow(child) && isCard(child),
    );
    const rows = new Map<number, Element[]>();
    for (const card of cards) {
      const top = Math.round(card.getBoundingClientRect().top);
      const row = [...rows.keys()].find(
        (rowTop) => Math.abs(rowTop - top) <= 1,
      );
      rows.set(row ?? top, [...(rows.get(row ?? top) ?? []), card]);
    }
    for (const row of rows.values()) {
      if (row.length < 2) continue;
      const heights = row.map((card) => card.getBoundingClientRect().height);
      if (Math.max(...heights) - Math.min(...heights) > 1) {
        faults.push({
          kind: "uneven row",
          where: describe(parent),
          detail: `card heights ${heights.map(round).join(", ")} px`,
        });
      }
    }
  }

  // 8. A button, or a short label, on more than one line. A short label is text of up to
  // four words in a link that stands on its own, or in a small rounded box: a top bar link,
  // a chip, a tag or a badge. Text in a card is not a label, so a caption may wrap, and so
  // may a link inside a sentence. Each block of text is counted on its own, so a number
  // with its caption under it is not a wrapped label.
  const buttons = "button, [role='button'], [role='tab'], summary";

  // The button or label around the text, up to the card it is in, if any.
  function labelAround(owner: Element) {
    const button = owner.closest(buttons);
    if (button) return button;
    for (
      let element: Element | null = owner;
      element && element !== document.body && !isCard(element);
      element = element.parentElement
    ) {
      const isLink = element.localName === "a" && !isInline(element);
      const isShort = wordsIn(element) <= 4;
      if ((isLink || isRoundedBox(element)) && isShort) return element;
    }
    return null;
  }

  function wordsIn(element: Element) {
    return (element.textContent ?? "").trim().split(/\s+/).length;
  }

  const blocks = new Map<Element, Box[]>();
  for (const { owner, lines } of texts) {
    blocks.set(owner, [...(blocks.get(owner) ?? []), ...lines]);
  }

  const reported = new Set<Element>();
  for (const [owner, lines] of blocks) {
    const label = labelAround(owner);
    if (!label || reported.has(label)) continue;

    const isButton = label.matches(buttons);
    const lineCount = countLines(lines);
    if (lineCount > 1) {
      reported.add(label);
      faults.push({
        kind: isButton ? "wrapped button" : "wrapped label",
        where: describe(label),
        detail: `${lineCount} lines`,
      });
    }
  }

  return faults;
}

// The faults as lines that say what to fix, such as
// "overlap: div.card "One" and div.card "Two" (they share 20 × 40 px)".
export function faultLines(faults: LayoutFault[]) {
  return faults.map(
    (fault) => `${fault.kind}: ${fault.where} (${fault.detail})`,
  );
}

// Every fault on the page, in every tab state: once as the page loads, then once with each
// tab chosen (plan section 7.1). A tab that the reader cannot see at this width is skipped.
export async function layoutFaultsInEveryTabState(page: Page) {
  const found = faultLines(await page.evaluate(findLayoutFaults, sideMargin));
  const tabs = page.getByRole("tab");

  for (const tab of await tabs.all()) {
    if (!(await tab.isVisible())) continue;
    await tab.click();
    const name = await tabName(tab);
    const faults = await page.evaluate(findLayoutFaults, sideMargin);
    found.push(
      ...faultLines(faults).map((line) => `with tab "${name}": ${line}`),
    );
  }

  return [...new Set(found)];
}

async function tabName(tab: Locator) {
  return (await tab.textContent())?.replace(/\s+/g, " ").trim() ?? "";
}
