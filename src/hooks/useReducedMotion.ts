import { useSyncExternalStore } from "react";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const query = matchMedia(reducedMotionQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function readReducedMotion() {
  return matchMedia(reducedMotionQuery).matches;
}

// The pre-rendered page cannot know the reader's setting, so it is built still, as a
// reader with reduced motion sees it. React reads the real setting when the page hydrates.
function serverReducedMotion() {
  return true;
}

// True while the reader asks for reduced motion. It follows changes to the setting
// (spec section 6.5, item 9).
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    readReducedMotion,
    serverReducedMotion,
  );
}
