import { render, screen, within } from "@testing-library/react";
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

  // Spec sections 6.1.1 and 6.5, item 5: option F, which the owner chose on 2027-01-02.
  it("shows the name, the first sentence, the actions and then the rest, with no job title", async () => {
    const Stub = createRoutesStub([{ path: "/", Component: HomePage }]);
    render(<Stub />);
    await screen.findByRole("heading", { level: 1, name: "Oliver Bourne" });

    const introduction = screen.getByRole("main").querySelector("header")!;
    const order = [
      within(introduction).getByRole("heading", { level: 1 }),
      within(introduction).getByText(/^I build business systems/),
      within(introduction).getByRole("link", { name: "GitHub" }),
      within(introduction).getByText(/^I work across the full stack/),
    ];
    const positions = order.map((element) =>
      [...introduction.querySelectorAll("*")].indexOf(element),
    );

    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    expect(positions).not.toContain(-1);
    expect(introduction).not.toHaveTextContent("Full Stack Developer");
  });

  // Spec section 6.5, item 5: the order the owner agreed on 2026-11-12.
  it("puts the sections in the agreed order, ending with the LinkedIn action", async () => {
    const Stub = createRoutesStub([{ path: "/", Component: HomePage }]);
    render(<Stub />);
    await screen.findByRole("heading", { level: 1, name: "Oliver Bourne" });

    const main = screen.getByRole("main");
    const order = [
      screen.getByRole("heading", { level: 1 }),
      screen.getAllByRole("article")[0],
      screen.getByRole("heading", {
        name: "Agreed in writing before any code",
      }),
      screen.getByRole("heading", { name: "Experience, drawn to scale" }),
      screen.getByRole("region", { name: "Testimonials" }),
      screen.getByRole("heading", { name: "Want to talk?" }),
    ];
    const positions = order.map((element) =>
      [...main.querySelectorAll("*")].indexOf(element),
    );

    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    expect(positions).not.toContain(-1);
    expect(
      main.querySelector("section:last-child a[href*='linkedin.com']"),
    ).toHaveTextContent("Message me on LinkedIn");
  });
});
