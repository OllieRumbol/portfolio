import { useSyncExternalStore } from "react";

// Nothing changes after the page hydrates, so nothing is watched.
function subscribe() {
  return () => {};
}

function inBrowser() {
  return true;
}

function inPrerender() {
  return false;
}

// False in the pre-rendered HTML and while React hydrates it, then true. A part that shows
// one item at a time shows every item until then, so a reader without JavaScript still
// gets all of them (plan section 3.5, "Interactive details without JavaScript").
export function useHydrated() {
  return useSyncExternalStore(subscribe, inBrowser, inPrerender);
}
