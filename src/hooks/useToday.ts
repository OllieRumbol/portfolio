import { useSyncExternalStore } from "react";
import { monthOf } from "@/lib/months";
import type { Month } from "@/types/content";

// The month does not change while a page is open, so nothing is watched.
function subscribe() {
  return () => {};
}

function readMonth() {
  return monthOf(new Date());
}

// The pre-rendered page is built with the month of the build. React uses the same month
// while it hydrates the page, so the two match.
function buildMonth() {
  return __BUILD_MONTH__ as Month;
}

// The month to draw "now" in: the build month in the pre-rendered HTML, and the reader's
// month after hydration (plan section 3.5, "Now" on the timelines). A site can stay live
// for months between builds, so the reader's month keeps the career to scale.
export function useToday() {
  return useSyncExternalStore(subscribe, readMonth, buildMonth);
}
