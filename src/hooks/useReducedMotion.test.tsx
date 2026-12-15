import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import {
  fakeMatchMedia,
  removeBrowserFakes,
  setReducedMotion,
} from "@/test/browserFakes";

function Motion() {
  return <p>{useReducedMotion() ? "still" : "moving"}</p>;
}

afterEach(() => {
  removeBrowserFakes();
});

describe("useReducedMotion", () => {
  it("is true in the pre-rendered HTML, so the page is built still", () => {
    expect(renderToString(<Motion />)).toContain("still");
  });

  it("follows the reader's setting", () => {
    fakeMatchMedia(true);

    render(<Motion />);

    expect(screen.getByText("still")).toBeInTheDocument();
  });

  it("follows a change to the setting", () => {
    fakeMatchMedia(false);
    render(<Motion />);
    expect(screen.getByText("moving")).toBeInTheDocument();

    setReducedMotion(true);

    expect(screen.getByText("still")).toBeInTheDocument();
  });
});
