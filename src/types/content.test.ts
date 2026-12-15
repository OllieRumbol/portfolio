import { describe, expect, it } from "vitest";
import type { Month } from "@/types/content";

// The type check (npm run typecheck) is the real test here. It fails if a line below
// that is marked as an expected error compiles.
describe("Month", () => {
  it("accepts a year with a month from 01 to 12, and nothing else", () => {
    const months: Month[] = ["2018-08", "2026-12"];
    // @ts-expect-error A month after 12 is not a Month.
    const afterDecember: Month = "2026-13";
    // @ts-expect-error A month needs two digits.
    const oneDigit: Month = "2026-3";

    expect([...months, afterDecember, oneDigit]).toHaveLength(4);
  });
});
