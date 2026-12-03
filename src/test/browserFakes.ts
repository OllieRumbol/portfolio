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

type Report = (entries: { isIntersecting: boolean }[]) => void;

const observers = new Set<{ report: Report; observing: boolean }>();

// Each observer reports at the start, as a browser's does, with `onScreenAtStart`.
export function fakeIntersectionObserver(onScreenAtStart: boolean) {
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
        this.entry.report([{ isIntersecting: onScreenAtStart }]);
      }

      disconnect() {
        this.entry.observing = false;
        observers.delete(this.entry);
      }
    },
  );
}

export function scrollOnScreen(onScreen: boolean) {
  act(() => {
    for (const observer of observers) {
      if (observer.observing) observer.report([{ isIntersecting: onScreen }]);
    }
  });
}

export function removeBrowserFakes() {
  vi.unstubAllGlobals();
  motionListeners.clear();
  observers.clear();
  reducedMotion = false;
}
