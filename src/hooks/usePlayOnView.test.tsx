import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { usePlayOnView } from "@/hooks/usePlayOnView";
import {
  fakeIntersectionObserver,
  fakeMatchMedia,
  removeBrowserFakes,
  scrollOnScreen,
  setReducedMotion,
} from "@/test/browserFakes";

function Drawing() {
  const { ref, state } = usePlayOnView<HTMLDivElement>();
  return <div ref={ref} data-play={state} data-testid="drawing" />;
}

function playState() {
  return screen.getByTestId("drawing").dataset.play;
}

afterEach(() => {
  removeBrowserFakes();
});

describe("usePlayOnView", () => {
  // A reader without JavaScript gets the pre-rendered HTML (spec section 6.7).
  it("is finished in the pre-rendered HTML", () => {
    expect(renderToString(<Drawing />)).toContain('data-play="finished"');
  });

  it("plays at once when the drawing is on screen", () => {
    fakeMatchMedia(false);
    fakeIntersectionObserver(true);

    render(<Drawing />);

    expect(playState()).toBe("playing");
  });

  it("waits off screen, plays when it comes on screen, and plays only once", () => {
    fakeMatchMedia(false);
    fakeIntersectionObserver(false);
    render(<Drawing />);
    expect(playState()).toBe("waiting");

    scrollOnScreen(true);
    expect(playState()).toBe("playing");

    scrollOnScreen(false);
    expect(playState()).toBe("playing");
  });

  it("stays finished with reduced motion", () => {
    fakeMatchMedia(true);
    fakeIntersectionObserver(false);
    render(<Drawing />);

    scrollOnScreen(true);

    expect(playState()).toBe("finished");
  });

  it("stays finished without IntersectionObserver", () => {
    fakeMatchMedia(false);

    render(<Drawing />);

    expect(playState()).toBe("finished");
  });

  it("shows the finished drawing when the reader turns on reduced motion", () => {
    fakeMatchMedia(false);
    fakeIntersectionObserver(false);
    render(<Drawing />);
    expect(playState()).toBe("waiting");

    setReducedMotion(true);

    expect(playState()).toBe("finished");
  });

  it("does not play again after the reader turns reduced motion on and off", () => {
    fakeMatchMedia(false);
    fakeIntersectionObserver(true);
    render(<Drawing />);
    expect(playState()).toBe("playing");

    // Off screen now, so a new observer reports that it is not on screen.
    fakeIntersectionObserver(false);
    setReducedMotion(true);
    setReducedMotion(false);

    expect(playState()).toBe("playing");
  });
});
