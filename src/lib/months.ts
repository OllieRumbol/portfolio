import type { CareerBlock, Month } from "@/types/content";

export const monthNames = [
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

function parts(month: Month) {
  const [year, number] = month.split("-").map(Number);
  return { year: year ?? 0, number: number ?? 1 };
}

// A month as one count from year 0, so two months can be subtracted: March 2023 is
// 2023 * 12 + 2.
export function monthIndex(month: Month) {
  const { year, number } = parts(month);
  return year * 12 + number - 1;
}

// The month of a date, such as "2026-12".
export function monthOf(date: Date): Month {
  const number = String(date.getMonth() + 1).padStart(2, "0");
  return `${date.getFullYear()}-${number}` as Month;
}

// How many months a span covers, counting its first and last month. August 2018 to
// September 2019 is 14 months.
export function monthsBetween(start: Month, end: Month) {
  const first = parts(start);
  const last = parts(end);
  return (last.year - first.year) * 12 + (last.number - first.number) + 1;
}

// How many months a career block covers. A block that runs to now ends in `today`.
export function blockMonths(block: CareerBlock, today: Month) {
  const end = block.end === "now" ? today : block.end;
  return monthsBetween(block.start, end);
}

// "August 2018".
export function monthName(month: Month) {
  const { year, number } = parts(month);
  return `${monthNames[number - 1]} ${year}`;
}

// The dates under a block: "August 2018 – September 2019", or "March 2023 – now". A
// study block shows years only, "2019 – 2020", because its months are approximate and its
// block is narrow.
export function blockDates(block: CareerBlock) {
  if (block.kind === "study") {
    const startYear = parts(block.start).year;
    const endYear = block.end === "now" ? "now" : parts(block.end).year;
    return `${startYear} – ${endYear}`;
  }

  const end = block.end === "now" ? "now" : monthName(block.end);
  return `${monthName(block.start)} – ${end}`;
}
