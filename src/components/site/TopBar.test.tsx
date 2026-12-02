import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TopBar } from "@/components/site/TopBar";

// jsdom has no matchMedia. This one starts at phone width, and resizeTo changes the width.
let phoneWidth = true;
const widthListeners = new Set<() => void>();

beforeEach(() => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    media: query,
    get matches() {
      return phoneWidth;
    },
    addEventListener: (_type: string, listener: () => void) =>
      widthListeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) =>
      widthListeners.delete(listener),
  }));
});

afterEach(() => {
  vi.unstubAllGlobals();
  widthListeners.clear();
  phoneWidth = true;
});

function resizeTo(phone: boolean) {
  phoneWidth = phone;
  act(() => {
    widthListeners.forEach((listener) => listener());
  });
}

function renderAt(address: string) {
  const Stub = createRoutesStub([{ path: "*", Component: TopBar }]);
  render(<Stub initialEntries={[address]} />);
}

// The bar with a link after it, as the page body is on the site.
function renderWithPageAt(address: string) {
  function BarAndPage() {
    return (
      <>
        <TopBar />
        <a href="#page">Page link</a>
      </>
    );
  }
  const Stub = createRoutesStub([{ path: "*", Component: BarAndPage }]);
  render(<Stub initialEntries={[address]} />);
}

// The bar's own links. The phone menu has a second set, in the "Menu" navigation.
async function mainNav() {
  return screen.findByRole("navigation", { name: "Main" });
}

// The phone menu's panel. Testing Library does not skip an inert element, so the tests
// check the inert attribute themselves.
function phoneMenu() {
  return screen.getByRole("navigation", { name: "Menu" });
}

describe("TopBar", () => {
  it("links home and to the three other pages", async () => {
    renderAt("/");

    const nav = await mainNav();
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

    const nav = await mainNav();
    expect(within(nav).getByRole("link", { name: "Projects" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(
      within(nav).getByRole("link", { name: "Experience" }),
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

    const contact = within(await mainNav()).getByRole("link", {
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

describe("TopBar phone menu", () => {
  it("starts closed, with the button pointing at the inert menu", async () => {
    renderAt("/");

    const button = await screen.findByRole("button", { name: "Menu" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveAttribute("aria-controls", phoneMenu().id);
    expect(phoneMenu()).toHaveAttribute("inert");
  });

  it("opens with the button, with every page, LinkedIn and the current page marked", async () => {
    const user = userEvent.setup();
    renderAt("/experience/");

    const button = await screen.findByRole("button", { name: "Menu" });
    await user.click(button);

    expect(button).toHaveAttribute("aria-expanded", "true");
    const menu = phoneMenu();
    expect(menu).not.toHaveAttribute("inert");
    expect(
      within(menu).getByRole("link", { name: "Experience" }),
    ).toHaveAttribute("aria-current", "page");
    expect(
      within(menu).getByRole("link", { name: "Projects" }),
    ).toHaveAttribute("href", "/projects/");
    expect(within(menu).getByRole("link", { name: "Claude" })).toHaveAttribute(
      "href",
      "/claude/",
    );
    const contact = within(menu).getByRole("link", {
      name: "Message me on LinkedIn",
    });
    expect(contact).toHaveAttribute("target", "_blank");
    expect(contact).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("closes with the button", async () => {
    const user = userEvent.setup();
    renderAt("/");

    const button = await screen.findByRole("button", { name: "Menu" });
    await user.click(button);
    await user.click(button);

    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(phoneMenu()).toHaveAttribute("inert");
  });

  it("closes when a page link is chosen", async () => {
    const user = userEvent.setup();
    renderAt("/");

    const button = await screen.findByRole("button", { name: "Menu" });
    await user.click(button);
    await user.click(within(phoneMenu()).getByRole("link", { name: "Claude" }));

    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(phoneMenu()).toHaveAttribute("inert");
    expect(
      within(await mainNav()).getByRole("link", { name: "Claude" }),
    ).toHaveAttribute("aria-current", "page");
  });

  it("closes when the current page's link is chosen", async () => {
    const user = userEvent.setup();
    renderAt("/claude/");

    const button = await screen.findByRole("button", { name: "Menu" });
    await user.click(button);
    await user.click(within(phoneMenu()).getByRole("link", { name: "Claude" }));

    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveFocus();
  });

  it("closes with Escape and puts focus back on the button", async () => {
    const user = userEvent.setup();
    renderAt("/");

    const button = await screen.findByRole("button", { name: "Menu" });
    await user.click(button);
    within(phoneMenu()).getByRole("link", { name: "Projects" }).focus();
    await user.keyboard("{Escape}");

    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveFocus();
  });

  // As after the Back button: the page changes without a tap in the menu.
  it("closes when the page changes another way", async () => {
    const user = userEvent.setup();
    renderAt("/");

    const button = await screen.findByRole("button", { name: "Menu" });
    await user.click(button);
    await user.click(
      within(await mainNav()).getByRole("link", { name: "Projects" }),
    );

    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(phoneMenu()).toHaveAttribute("inert");
  });

  // As after Back then Forward: the menu was open on this page, but the reader left it.
  it("stays closed on a return to the page where it was opened", async () => {
    const user = userEvent.setup();
    renderAt("/");

    const button = await screen.findByRole("button", { name: "Menu" });
    await user.click(button);
    const nav = await mainNav();
    await user.click(within(nav).getByRole("link", { name: "Projects" }));
    await user.click(within(nav).getByRole("link", { name: "Oliver Bourne" }));

    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(phoneMenu()).toHaveAttribute("inert");
  });

  it("closes when Tab moves past the last menu item", async () => {
    const user = userEvent.setup();
    renderWithPageAt("/");

    const button = await screen.findByRole("button", { name: "Menu" });
    await user.click(button);
    within(phoneMenu())
      .getByRole("link", { name: "Message me on LinkedIn" })
      .focus();
    await user.tab();

    expect(screen.getByRole("link", { name: "Page link" })).toHaveFocus();
    expect(button).toHaveAttribute("aria-expanded", "false");
  });

  // As when a phone turns sideways and back.
  it("closes when the window grows past the phone width, and stays closed", async () => {
    const user = userEvent.setup();
    renderAt("/");

    const button = await screen.findByRole("button", { name: "Menu" });
    await user.click(button);
    resizeTo(false);
    resizeTo(true);

    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(phoneMenu()).toHaveAttribute("inert");
  });

  it("stays open while focus moves inside the menu", async () => {
    const user = userEvent.setup();
    renderAt("/");

    const button = await screen.findByRole("button", { name: "Menu" });
    await user.click(button);
    within(phoneMenu()).getByRole("link", { name: "Projects" }).focus();
    await user.tab();

    expect(
      within(phoneMenu()).getByRole("link", { name: "Claude" }),
    ).toHaveFocus();
    expect(button).toHaveAttribute("aria-expanded", "true");
  });
});
