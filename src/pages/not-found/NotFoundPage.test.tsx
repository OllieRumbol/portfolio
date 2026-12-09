import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { notFoundPage } from "@/content/site";
import NotFoundPage from "@/pages/not-found/NotFoundPage";
import {
  fakeIntersectionObserver,
  fakeMatchMedia,
  removeBrowserFakes,
} from "@/test/browserFakes";

function renderAt(address: string) {
  const Stub = createRoutesStub([{ path: "*", Component: NotFoundPage }]);
  render(<Stub initialEntries={[address]} />);
}

describe("NotFoundPage", () => {
  beforeEach(() => {
    fakeMatchMedia(false);
    fakeIntersectionObserver(1);
  });

  afterEach(() => {
    removeBrowserFakes();
  });

  it("shows the address the reader asked for", async () => {
    renderAt("/no-such-page");

    expect(
      await screen.findByRole("heading", { level: 1, name: "Page not found" }),
    ).toBeInTheDocument();
    expect(screen.getByText("/no-such-page").tagName).toBe("CODE");
  });

  it("links to the home page and each page, with what it holds", async () => {
    renderAt("/no-such-page");

    expect(
      await screen.findByRole("link", { name: notFoundPage.home }),
    ).toHaveAttribute("href", "/");
    for (const { label, href, text } of notFoundPage.pages) {
      expect(
        screen.getByRole("link", { name: `${label} ${text}` }),
      ).toHaveAttribute("href", href);
    }
  });

  it("hides the drawn 404 from screen readers", async () => {
    renderAt("/no-such-page");
    await screen.findByRole("heading", { level: 1 });

    const drawn = screen.getByText("0").closest("p");
    expect(drawn).toHaveAttribute("aria-hidden", "true");
    expect(drawn?.textContent).toBe("404");
  });
});
