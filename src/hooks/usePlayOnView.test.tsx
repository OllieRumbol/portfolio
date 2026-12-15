import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { usePlayOnView } from "@/hooks/usePlayOnView";
import {
  fakeIntersectionObserver,
  fakeMatchMedia,
  removeBrowserFakes,
  scrollTo,
  setReducedMotion,
} from "@/test/browserFakes";

function Drawing() {
  const { ref, state } = usePlayOnView<HTMLDivElement>();
  return <div ref={ref} data-play={state} data-testid="drawing" />;
}

function DrawingWithReplay() {
  const { ref, state, replay } = usePlayOnView<HTMLDivElement>();
  return (
    <>
      <div ref={ref} data-play={state} data-testid="drawing" />
      <button type="button" onClick={replay}>
        Replay
      </button>
    </>
  );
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
    fakeIntersectionObserver(1);

    render(<Drawing />);

    expect(playState()).toBe("playing");
  });

  it("waits off screen, plays when it comes on screen, and plays only once", () => {
    fakeMatchMedia(false);
    fakeIntersectionObserver(0);
    render(<Drawing />);
    expect(playState()).toBe("waiting");

    scrollTo(1);
    expect(playState()).toBe("playing");

    scrollTo(0);
    expect(playState()).toBe("playing");
  });

  // The browser reports at the start even when less than the threshold is on screen.
  it("waits when only a little of it is on screen, and plays when enough is", () => {
    fakeMatchMedia(false);
    fakeIntersectionObserver(0.1);
    render(<Drawing />);
    expect(playState()).toBe("waiting");

    scrollTo(0.3);

    expect(playState()).toBe("playing");
  });

  it("stays finished with reduced motion", () => {
    fakeMatchMedia(true);
    fakeIntersectionObserver(0);
    render(<Drawing />);

    scrollTo(1);

    expect(playState()).toBe("finished");
  });

  it("stays finished without IntersectionObserver", () => {
    fakeMatchMedia(false);

    render(<Drawing />);

    expect(playState()).toBe("finished");
  });

  it("shows the finished drawing when the reader turns on reduced motion", () => {
    fakeMatchMedia(false);
    fakeIntersectionObserver(0);
    render(<Drawing />);
    expect(playState()).toBe("waiting");

    setReducedMotion(true);

    expect(playState()).toBe("finished");
  });

  it("does not go back to waiting after the reader turns reduced motion on and off", () => {
    fakeMatchMedia(false);
    fakeIntersectionObserver(1);
    render(<Drawing />);
    expect(playState()).toBe("playing");

    // Off screen now, so a new observer reports that it is not on screen.
    fakeIntersectionObserver(0);
    setReducedMotion(true);
    setReducedMotion(false);

    expect(playState()).toBe("playing");
  });

  // The Replay button on the Projects page (projects-v3.html): back to the start, then play.
  it("plays again from the start on replay", async () => {
    const user = userEvent.setup();
    fakeMatchMedia(false);
    fakeIntersectionObserver(1);
    render(<DrawingWithReplay />);
    // Each record keeps the value before the change, so the records show every step.
    const before: (string | null)[] = [];
    const watcher = new MutationObserver((records) => {
      before.push(...records.map((record) => record.oldValue));
    });
    watcher.observe(screen.getByTestId("drawing"), {
      attributeFilter: ["data-play"],
      attributeOldValue: true,
    });

    await user.click(screen.getByRole("button", { name: "Replay" }));
    watcher.disconnect();

    expect([...before, playState()]).toEqual(["playing", "waiting", "playing"]);
  });
});
