import { describe, expect, it } from "vitest";
import type { CareerBlock } from "@/types/content";
import {
  blockDates,
  blockMonths,
  monthName,
  monthOf,
  monthsBetween,
} from "@/lib/months";

const axa: CareerBlock = {
  title: "Software Developer",
  place: "AXA PPP",
  start: "2018-08",
  end: "2019-09",
  kind: "work",
  anchor: "axa",
};

const logistics: CareerBlock = {
  title: "Full Stack Developer",
  place: "Logistics UK",
  start: "2023-03",
  end: "now",
  kind: "now",
  anchor: "logistics",
};

describe("monthsBetween", () => {
  it("counts the first and the last month", () => {
    expect(monthsBetween("2018-08", "2019-09")).toBe(14);
  });

  it("counts one month for a span that starts and ends in the same month", () => {
    expect(monthsBetween("2022-01", "2022-01")).toBe(1);
  });

  it("counts across several years", () => {
    expect(monthsBetween("2020-06", "2023-03")).toBe(34);
  });
});

describe("blockMonths", () => {
  it("uses the block's own end", () => {
    expect(blockMonths(axa, "2026-12")).toBe(14);
  });

  it("ends a block that runs to now in the month given", () => {
    expect(blockMonths(logistics, "2026-11")).toBe(45);
    expect(blockMonths(logistics, "2026-12")).toBe(46);
  });
});

describe("monthOf", () => {
  it("gives the year and the month with two digits", () => {
    expect(monthOf(new Date(2026, 2, 15))).toBe("2026-03");
    expect(monthOf(new Date(2026, 11, 31))).toBe("2026-12");
  });
});

describe("monthName", () => {
  it("writes the month in full", () => {
    expect(monthName("2018-08")).toBe("August 2018");
  });
});

describe("blockDates", () => {
  it("writes a work block's months in full", () => {
    expect(blockDates(axa)).toBe("August 2018 – September 2019");
  });

  it("ends a block that runs to now with 'now'", () => {
    expect(blockDates(logistics)).toBe("March 2023 – now");
  });

  it("writes a study block's years only", () => {
    const finalYear: CareerBlock = {
      ...axa,
      start: "2019-10",
      end: "2020-05",
      kind: "study",
    };

    expect(blockDates(finalYear)).toBe("2019 – 2020");
  });
});
