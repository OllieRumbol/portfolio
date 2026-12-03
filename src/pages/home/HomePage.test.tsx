import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import HomePage from "@/pages/home/HomePage";
import {
  fakeIntersectionObserver,
  fakeMatchMedia,
  removeBrowserFakes,
} from "@/test/browserFakes";

describe("HomePage", () => {
  beforeEach(() => {
    fakeMatchMedia(false);
    fakeIntersectionObserver(1);
  });

  afterEach(() => {
    removeBrowserFakes();
  });

  it("shows the owner's name as the page heading", async () => {
    const Stub = createRoutesStub([{ path: "/", Component: HomePage }]);
    render(<Stub />);

    expect(
      await screen.findByRole("heading", { level: 1, name: "Oliver Bourne" }),
    ).toBeInTheDocument();
  });
});
