import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Bullseye } from "@/pages/home/Bullseye";
import {
  fakeIntersectionObserver,
  fakeMatchMedia,
  removeBrowserFakes,
} from "@/test/browserFakes";

describe("Bullseye", () => {
  beforeEach(() => {
    fakeMatchMedia(false);
    fakeIntersectionObserver(1);
  });

  afterEach(() => {
    removeBrowserFakes();
  });

  it("draws the target on the first 'o' of the surname", () => {
    const { container } = render(<Bullseye name="Oliver Bourne" />);

    const drawn = container.querySelector("h1 > [aria-hidden='true']");
    expect(drawn?.textContent).toBe("Oliver Bourne");
    expect(drawn?.querySelector("svg")?.parentElement?.textContent).toBe("o");
  });

  it("draws a surname with no 'o' once, with no target", () => {
    const { container } = render(<Bullseye name="Ada Smith" />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Ada Smith" }),
    ).toBeInTheDocument();
    const drawn = container.querySelector("h1 > [aria-hidden='true']");
    expect(drawn?.textContent).toBe("Ada Smith");
    expect(container.querySelector("svg")).toBeNull();
  });
});
