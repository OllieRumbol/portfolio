import { act } from "@testing-library/react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useScrollToAddressedSection } from "@/hooks/useScrollToAddressedSection";

function Page() {
  useScrollToAddressedSection();
  return <section id="axa">AXA PPP</section>;
}

let container: HTMLDivElement;
let root: Root | undefined;
let scrolls: string[];

// Hydrates the pre-rendered page, as the browser does when a reader opens an address.
function openPrerenderedPage() {
  container.innerHTML = renderToString(<Page />);
  container.querySelector("section")!.scrollIntoView = function (
    this: Element,
  ) {
    scrolls.push(this.id);
  };
  act(() => {
    root = hydrateRoot(container, <Page />);
  });
}

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ["requestAnimationFrame", "cancelAnimationFrame"],
  });
  window.history.replaceState(null, "", "/experience/#axa");
  container = document.createElement("div");
  document.body.append(container);
  scrolls = [];
});

afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  container.remove();
  window.history.replaceState(null, "", "/");
  vi.useRealTimers();
});

describe("useScrollToAddressedSection", () => {
  // The browser's own smooth scroll can still be running when the page hydrates, and its
  // next step moves the page off the section.
  it("scrolls to the addressed section when the page hydrates, and again on the next frame", () => {
    openPrerenderedPage();
    expect(scrolls).toEqual(["axa"]);

    act(() => {
      vi.advanceTimersToNextFrame();
    });

    expect(scrolls).toEqual(["axa", "axa"]);
  });

  it("does not scroll on the next frame when the page has closed", () => {
    openPrerenderedPage();

    act(() => root?.unmount());
    root = undefined;
    vi.advanceTimersToNextFrame();

    expect(scrolls).toEqual(["axa"]);
  });

  it("does not scroll when the address names no section", () => {
    window.history.replaceState(null, "", "/experience/");

    openPrerenderedPage();
    act(() => {
      vi.advanceTimersToNextFrame();
    });

    expect(scrolls).toEqual([]);
  });

  // Decoding this address throws, and an error screen replaced the page.
  it("leaves the page as it is when the address ends in a broken percent sign", () => {
    window.history.replaceState(null, "", "/experience/#100%");

    openPrerenderedPage();

    expect(container).toHaveTextContent("AXA PPP");
    expect(scrolls).toEqual([]);
  });
});
