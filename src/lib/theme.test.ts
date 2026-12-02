import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { themeScript, themeStorageKey } from "@/lib/theme";

// The theme script runs in <head> before the page paints (spec section 6.5, item 3).
// The page runs the script as an inline string, so the test runs the same string.
function runThemeScript() {
  // eslint-disable-next-line @typescript-eslint/no-implied-eval, @typescript-eslint/no-unsafe-call
  new Function(themeScript)();
}

function deviceSetting(dark: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: dark && query === "(prefers-color-scheme: dark)",
  }));
}

function blockStorage() {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new DOMException("Storage is blocked", "SecurityError");
  });
}

describe("themeScript", () => {
  beforeEach(() => {
    delete document.documentElement.dataset.theme;
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("follows the device setting on the first visit", () => {
    deviceSetting(true);

    runThemeScript();

    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("uses the stored choice over the device setting", () => {
    deviceSetting(true);
    localStorage.setItem(themeStorageKey, "light");

    runThemeScript();

    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("ignores a stored value that is not a theme", () => {
    deviceSetting(false);
    localStorage.setItem(themeStorageKey, "purple");

    runThemeScript();

    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("follows the device setting when storage is blocked", () => {
    deviceSetting(true);
    blockStorage();

    runThemeScript();

    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});
