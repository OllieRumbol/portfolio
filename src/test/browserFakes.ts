import { act } from "@testing-library/react";
import { vi } from "vitest";

// jsdom has neither matchMedia nor IntersectionObserver. These fakes let a test set the
// reader's motion setting and move an element on or off screen.

let reducedMotion = false;
const motionListeners = new Set<() => void>();

export function fakeMatchMedia(reduced: boolean) {
  reducedMotion = reduced;
  vi.stubGlobal("matchMedia", (query: string) => ({
    media: query,
    get matches() {
      return query === "(prefers-reduced-motion: reduce)" && reducedMotion;
    },
    addEventListener: (_type: string, listener: () => void) =>
      motionListeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) =>
      motionListeners.delete(listener),
  }));
}

export function setReducedMotion(reduced: boolean) {
  reducedMotion = reduced;
  act(() => {
    motionListeners.forEach((listener) => listener());
  });
}

type Entry = { isIntersecting: boolean; intersectionRatio: number };
type Report = (entries: Entry[]) => void;

// An entry for a drawing with this share of it on screen, from 0 to 1.
function entryFor(share: number): Entry {
  return { isIntersecting: share > 0, intersectionRatio: share };
}

const observers = new Set<{ report: Report; observing: boolean }>();

// Each observer reports at the start, as a browser's does, with `shareAtStart` of the
// drawing on screen.
export function fakeIntersectionObserver(shareAtStart: number) {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      private readonly entry: { report: Report; observing: boolean };

      constructor(report: Report) {
        this.entry = { report, observing: false };
        observers.add(this.entry);
      }

      observe() {
        this.entry.observing = true;
        this.entry.report([entryFor(shareAtStart)]);
      }

      disconnect() {
        this.entry.observing = false;
        observers.delete(this.entry);
      }
    },
  );
}

export function scrollTo(share: number) {
  act(() => {
    for (const observer of observers) {
      if (observer.observing) observer.report([entryFor(share)]);
    }
  });
}

export function removeBrowserFakes() {
  vi.unstubAllGlobals();
  motionListeners.clear();
  observers.clear();
  reducedMotion = false;
}
