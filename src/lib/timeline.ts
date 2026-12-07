import { monthIndex } from "@/lib/months";
import type { CareerBlock, Month, YearProject } from "@/types/content";

// A label under the career timeline: a year mark, or "Now". It sits inside one block, at a
// share of that block's width, so it stays to scale however wide the block is drawn.
export type TimelineMark = {
  label: string;
  block: number;
  share: number;
  now: boolean;
};

// A year mark closer than this share of the whole timeline to "Now", or to the mark before
// it, is left out, so no two labels touch. As the years pass, the timeline holds more of
// them, and every other year drops out. The marks show from 901 px, where the timeline is
// 797 px wide, so this keeps their centres at least 47 px apart. Each label is at most
// 31 px wide (measured in Chromium).
export const minimumGap = 0.06;

function lastMonth(block: CareerBlock, today: Month) {
  return monthIndex(block.end === "now" ? today : block.end);
}

// The year marks and "Now" under the career timeline (spec section 6.5, item 6). Each year
// is marked in January, inside the block that holds that month. "Now" is at the end of
// the block that runs to now, and is drawn at `today`, which the caller passes in (plan
// section 3.5, "Now" on the timelines).
export function timelineMarks(
  blocks: CareerBlock[],
  today: Month,
): TimelineMark[] {
  const first = blocks[0];
  if (!first) return [];

  const start = monthIndex(first.start);
  const end = monthIndex(today) + 1;
  const total = end - start;
  const marks: TimelineMark[] = [];

  const firstYear = Math.floor(start / 12) + 1;
  const lastYear = Math.floor(monthIndex(today) / 12);
  let lastPlace = -Infinity;
  for (let year = firstYear; year <= lastYear; year++) {
    const january = year * 12;
    const place = (january - start) / total;
    if (place - lastPlace < minimumGap || 1 - place < minimumGap) continue;

    const block = blocks.findIndex(
      (candidate) =>
        january >= monthIndex(candidate.start) &&
        january <= lastMonth(candidate, today),
    );
    if (block === -1) continue;

    const holder = blocks[block];
    const blockStart = monthIndex(holder.start);
    const blockLength = lastMonth(holder, today) - blockStart + 1;
    marks.push({
      label: String(year),
      block,
      share: (january - blockStart) / blockLength,
      now: false,
    });
    lastPlace = place;
  }

  const current = blocks.findIndex((block) => block.end === "now");
  if (current !== -1) {
    marks.push({ label: "Now", block: current, share: 1, now: true });
  }

  return marks;
}

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const countWords = ["no", "one", "two", "three", "four", "five", "six"];

type ChartMonths = NonNullable<YearProject["months"]>;

// The line beside a project in a year's chart, written from its months: "March to
// April", "June to September, more to do", "September onwards, into 2027" or "All year,
// in three phases".
export function laneLabel(months: ChartMonths, year: number) {
  const from = monthNames[months.start - 1];
  const to = monthNames[months.end - 1];

  if (months.start === 1 && months.end === 12) {
    const phases = months.phases ?? 1;
    return phases > 1
      ? `All year, in ${countWords[phases] ?? phases} phases`
      : "All year";
  }
  if (months.ongoing && months.end === 12) {
    return `${from} onwards, into ${year + 1}`;
  }
  if (months.ongoing) {
    return `${from} to ${to}, more to do`;
  }
  return `${from} to ${to}`;
}

// Where "Now" goes in a year's chart: the middle of today's month, as a share of the
// year. A chart for another year has no "Now", so null.
export function nowInYear(today: Month, year: number) {
  const months = monthIndex(today) - year * 12;
  if (months < 0 || months > 11) return null;
  return (months + 0.5) / 12;
}
