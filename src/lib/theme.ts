// The light and dark themes (spec section 6.5, item 3, and plan section 3.5, "Theme").
// The reader's choice is stored on their device. If storage is blocked, the theme follows
// the device setting, and the toggle still works for that visit.

export type Theme = "light" | "dark";

export const themeStorageKey = "theme";

// Runs in <head>, before the page paints, so the page never shows the other theme first.
// It must not depend on the bundle, because it runs before the bundle loads.
export const themeScript = `(function () {
  var theme = null;
  try {
    theme = localStorage.getItem("${themeStorageKey}");
  } catch (error) {}
  if (theme !== "light" && theme !== "dark") {
    theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  document.documentElement.dataset.theme = theme;
})();`;

export function otherTheme(theme: Theme): Theme {
  return theme === "dark" ? "light" : "dark";
}

export function readTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;

  try {
    localStorage.setItem(themeStorageKey, theme);
  } catch {
    // Storage is blocked. The theme still changes for this visit.
  }
}
