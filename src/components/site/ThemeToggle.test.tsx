import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { themeStorageKey } from "@/lib/theme";

describe("ThemeToggle", () => {
  beforeEach(() => {
    document.documentElement.dataset.theme = "light";
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("switches the theme and its label, and stores the choice", async () => {
    render(<ThemeToggle />);

    await userEvent.click(
      screen.getByRole("button", { name: "Switch to dark theme" }),
    );

    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem(themeStorageKey)).toBe("dark");
    expect(
      screen.getByRole("button", { name: "Switch to light theme" }),
    ).toBeInTheDocument();
  });

  it("shows the label for the theme the page already has", () => {
    document.documentElement.dataset.theme = "dark";

    render(<ThemeToggle />);

    expect(
      screen.getByRole("button", { name: "Switch to light theme" }),
    ).toBeInTheDocument();
  });

  it("still switches the theme when storage is blocked, with no error", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Storage is blocked", "SecurityError");
    });
    // React reports an error thrown in a click handler to the window.
    const errors: unknown[] = [];
    const recordError = (event: ErrorEvent) => {
      errors.push(event.error);
      event.preventDefault();
    };
    window.addEventListener("error", recordError);
    render(<ThemeToggle />);

    await userEvent.click(
      screen.getByRole("button", { name: "Switch to dark theme" }),
    );
    window.removeEventListener("error", recordError);

    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(errors).toEqual([]);
  });
});
