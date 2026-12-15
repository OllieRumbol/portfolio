import { useSyncExternalStore } from "react";
import { applyTheme, readTheme, type Theme } from "@/lib/theme";

// The theme lives on <html>, where the theme script in <head> set it before React loaded.
// This hook reads it from there and follows its changes.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

// The pre-rendered page cannot know the reader's theme, so it is built with the light
// theme's label. React then reads the real theme as soon as the page hydrates.
function serverTheme(): Theme {
  return "light";
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, readTheme, serverTheme);
  return { theme, setTheme: applyTheme };
}
