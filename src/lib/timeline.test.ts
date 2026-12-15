// Test 23, the unit half: the career timeline's marks are to scale, "Now" follows the date
// passed in, and no two labels touch (spec section 6.5, item 6).
import { describe, expect, it } from "vitest";
import { careerBlocks } from "@/content/experience";
import { monthIndex } from "@/lib/months";
import {
  laneLabel,
  minimumGap,
  nowInYear,
  timelineMarks,
  type TimelineMark,
} from "@/lib/timeline";
import type { Month } from "@/types/content";

// Each mark as "label in block at share", so a wrong place shows in the failure.
function describeMarks(marks: TimelineMark[]) {
  return marks.map(
    (mark) =>
      `${mark.label} in ${careerBlocks[mark.block]?.anchor} at ${mark.share.toFixed(4)}`,
  );
}

const at = (months: number, of: number) => (months / of).toFixed(4);

// Where a mark sits on the whole timeline, from 0 at the start to 1 at "Now".
function placeOnTimeline(mark: TimelineMark, today: Month) {
  const block = careerBlocks[mark.block];
  if (!block) throw new Error(`No block ${mark.block}`);
  const start = monthIndex(careerBlocks[0]?.start ?? block.start);
  const end = monthIndex(today) + 1;
  const blockStart = monthIndex(block.start);
  const blockEnd = block.end === "now" ? end : monthIndex(block.end) + 1;
  const month = blockStart + mark.share * (blockEnd - blockStart);
  return (month - start) / (end - start);
}

describe("timelineMarks (test 23)", () => {
  it("puts each January inside the block that holds it, to scale", () => {
    const marks = timelineMarks(careerBlocks, "2026-12");

    // AXA PPP runs 14 months from August 2018, so January 2019 is 5 months in. The final
    // year runs 8 months from October 2019. PageSuite runs 34 months from June 2020.
    // Logistics UK runs 46 months from March 2023 to December 2026.
    expect(describeMarks(marks)).toEqual([
      `2019 in axa at ${at(5, 14)}`,
      `2020 in education at ${at(3, 8)}`,
      `2021 in pagesuite at ${at(7, 34)}`,
      `2022 in pagesuite at ${at(19, 34)}`,
      `2023 in pagesuite at ${at(31, 34)}`,
      `2024 in logistics at ${at(10, 46)}`,
      `2025 in logistics at ${at(22, 46)}`,
      `2026 in logistics at ${at(34, 46)}`,
      `Now in logistics at ${at(1, 1)}`,
    ]);
  });

  it('puts "Now" at the date passed in, so the current block grows with it', () => {
    const december = timelineMarks(careerBlocks, "2026-12");
    const june = timelineMarks(careerBlocks, "2027-06");

    // In June 2027, Logistics UK runs 52 months, so January 2026 moves left.
    expect(describeMarks(june)).toContain(`2026 in logistics at ${at(34, 52)}`);
    expect(describeMarks(december)).toContain(
      `2026 in logistics at ${at(34, 46)}`,
    );
    expect(june.at(-1)).toMatchObject({ label: "Now", share: 1, now: true });
  });

  it('leaves out a year that would sit too close to "Now"', () => {
    const labels = (today: Month) =>
      timelineMarks(careerBlocks, today).map((mark) => mark.label);

    expect(labels("2027-02")).not.toContain("2027");
    expect(labels("2027-02").at(-1)).toBe("Now");
  });

  it("never lets two labels touch, month by month until 2060", () => {
    for (let year = 2023; year <= 2060; year++) {
      for (let month = 1; month <= 12; month++) {
        const today = `${year}-${String(month).padStart(2, "0")}` as Month;
        const places = timelineMarks(careerBlocks, today).map((mark) =>
          placeOnTimeline(mark, today),
        );

        for (let index = 1; index < places.length; index++) {
          const gap = (places[index] ?? 0) - (places[index - 1] ?? 0);
          expect(gap, `${today}, mark ${index}`).toBeGreaterThanOrEqual(
            minimumGap - 1e-9,
          );
        }
      }
    }
  });
});

describe("laneLabel", () => {
  it("writes each kind of lane as the mock-up does", () => {
    expect(laneLabel({ start: 1, end: 12, phases: 3 }, 2026)).toBe(
      "All year, in three phases",
    );
    expect(laneLabel({ start: 1, end: 12 }, 2026)).toBe("All year");
    expect(laneLabel({ start: 3, end: 4 }, 2026)).toBe("March to April");
    expect(laneLabel({ start: 6, end: 9, ongoing: true }, 2026)).toBe(
      "June to September, more to do",
    );
    expect(laneLabel({ start: 9, end: 12, ongoing: true }, 2026)).toBe(
      "September onwards, into 2027",
    );
  });
});

describe("nowInYear", () => {
  it("puts \"Now\" in the middle of today's month, and only in today's year", () => {
    expect(nowInYear("2026-12", 2026)).toBeCloseTo(11.5 / 12);
    expect(nowInYear("2026-01", 2026)).toBeCloseTo(0.5 / 12);
    expect(nowInYear("2027-01", 2026)).toBeNull();
    expect(nowInYear("2025-12", 2026)).toBeNull();
  });
});
