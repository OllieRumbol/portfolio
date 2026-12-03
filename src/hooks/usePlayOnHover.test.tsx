import { act, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { usePlayOnHover } from "@/hooks/usePlayOnHover";
import {
  fakeIntersectionObserver,
  fakeMatchMedia,
  removeBrowserFakes,
  setReducedMotion,
} from "@/test/browserFakes";

function Card() {
  const { state, cardProps } = usePlayOnHover();
  return (
    <article {...cardProps}>
      <div data-play={state} data-testid="drawing" tabIndex={0} />
      <a href="#elsewhere">Elsewhere</a>
    </article>
  );
}

function playState() {
  return screen.getByTestId("drawing").dataset.play;
}

const card = () => screen.getByRole("article");

afterEach(() => {
  removeBrowserFakes();
});

describe("usePlayOnHover", () => {
  it("is finished in the pre-rendered HTML", () => {
    expect(renderToString(<Card />)).toContain('data-play="finished"');
  });

  it("waits, plays while a mouse is over the card, and waits again when it leaves", () => {
    fakeMatchMedia(false);
    fakeIntersectionObserver(0);
    render(<Card />);
    expect(playState()).toBe("waiting");

    fireEvent.pointerEnter(card(), { pointerType: "mouse" });
    expect(playState()).toBe("playing");

    fireEvent.pointerLeave(card(), { pointerType: "mouse" });
    expect(playState()).toBe("waiting");
  });

  it("plays when the card gets focus, and waits when focus leaves the card", () => {
    fakeMatchMedia(false);
    fakeIntersectionObserver(0);
    render(<Card />);

    act(() => screen.getByTestId("drawing").focus());
    expect(playState()).toBe("playing");

    // Focus moves inside the card: it keeps playing.
    act(() => screen.getByRole("link").focus());
    expect(playState()).toBe("playing");

    act(() => screen.getByRole("link").blur());
    expect(playState()).toBe("waiting");
  });

  it("keeps playing after a tap, when the finger leaves the screen", () => {
    fakeMatchMedia(false);
    fakeIntersectionObserver(0);
    render(<Card />);

    fireEvent.pointerEnter(card(), { pointerType: "touch" });
    fireEvent.pointerLeave(card(), { pointerType: "touch" });

    expect(playState()).toBe("playing");
  });

  it("stops after a tap on the card's text when the reader taps outside the card", () => {
    fakeMatchMedia(false);
    fakeIntersectionObserver(0);
    render(<Card />);

    fireEvent.pointerEnter(card(), { pointerType: "touch" });
    fireEvent.pointerDown(card(), { pointerType: "touch" });
    expect(playState()).toBe("playing");

    fireEvent.pointerDown(document.body, { pointerType: "touch" });
    expect(playState()).toBe("waiting");
  });

  it("keeps playing when the mouse leaves while the drawing has focus", () => {
    fakeMatchMedia(false);
    fakeIntersectionObserver(0);
    render(<Card />);

    act(() => screen.getByTestId("drawing").focus());
    fireEvent.pointerEnter(card(), { pointerType: "mouse" });
    fireEvent.pointerLeave(card(), { pointerType: "mouse" });

    expect(playState()).toBe("playing");
  });

  it("is finished with reduced motion, and a hover does not play it", () => {
    fakeMatchMedia(true);
    fakeIntersectionObserver(0);
    render(<Card />);

    fireEvent.pointerEnter(card(), { pointerType: "mouse" });

    expect(playState()).toBe("finished");
  });

  it("is finished at once when the reader turns on reduced motion", () => {
    fakeMatchMedia(false);
    fakeIntersectionObserver(0);
    render(<Card />);
    fireEvent.pointerEnter(card(), { pointerType: "mouse" });

    setReducedMotion(true);

    expect(playState()).toBe("finished");
  });

  it("is finished in a browser without IntersectionObserver (plan section 4)", () => {
    fakeMatchMedia(false);
    render(<Card />);

    expect(playState()).toBe("finished");
  });
});
