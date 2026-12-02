import { render, screen, within } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";
import { TopBar } from "@/components/site/TopBar";

function renderAt(address: string) {
  const Stub = createRoutesStub([{ path: "*", Component: TopBar }]);
  render(<Stub initialEntries={[address]} />);
}

describe("TopBar", () => {
  it("links home and to the three other pages", async () => {
    renderAt("/");

    const nav = await screen.findByRole("navigation", { name: "Main" });
    expect(
      within(nav).getByRole("link", { name: "Oliver Bourne" }),
    ).toHaveAttribute("href", "/");
    expect(
      within(nav).getByRole("link", { name: "Experience" }),
    ).toHaveAttribute("href", "/experience/");
    expect(within(nav).getByRole("link", { name: "Projects" })).toHaveAttribute(
      "href",
      "/projects/",
    );
    expect(within(nav).getByRole("link", { name: "Claude" })).toHaveAttribute(
      "href",
      "/claude/",
    );
  });

  it("marks the current page", async () => {
    renderAt("/projects/");

    expect(
      await screen.findByRole("link", { name: "Projects" }),
    ).toHaveAttribute("aria-current", "page");
    expect(
      screen.getByRole("link", { name: "Experience" }),
    ).not.toHaveAttribute("aria-current");
  });

  it("has the theme toggle", async () => {
    renderAt("/");

    expect(
      await screen.findByRole("button", {
        name: /^Switch to (dark|light) theme$/,
      }),
    ).toBeInTheDocument();
  });

  it("has Message me on LinkedIn, opening in a new tab", async () => {
    renderAt("/");

    const contact = await screen.findByRole("link", {
      name: "Message me on LinkedIn",
    });
    expect(contact).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/oliver-bourne-a17aa91a3/",
    );
    expect(contact).toHaveAttribute("target", "_blank");
    expect(contact).toHaveAttribute("rel", "noopener noreferrer");
  });
});
