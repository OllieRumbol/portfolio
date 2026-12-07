import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useReducedMotion } from "@/hooks/useReducedMotion";

// How a drawing shows (plan section 3.5, "Animations"). Its CSS draws:
// - "finished": the end of the animation. This is its plain style, with no animation.
// - "waiting": the start of the animation, while the drawing is off screen.
// - "playing": the animation, from the start to the finished style, once.
export type PlayState = "finished" | "waiting" | "playing";

// The share of the drawing that must be on screen before it plays.
const onScreen = 0.3;

// Plays a drawing once, when it comes on screen. Put `ref` on the drawing and `state` in
// its data-play attribute.
//
// The drawing stays finished in the pre-rendered HTML, so a reader without JavaScript sees
// it whole. It also stays finished with reduced motion, and in a browser without
// IntersectionObserver (spec sections 6.5 items 9 and 10, and 6.7; plan section 4).
//
// A drawing that was never on screen is still "waiting" when the reader prints. So its CSS
// gives the waiting pose on screen only, in `@media screen`, and a printed page shows every
// drawing finished (spec section 6.7, printing).
export function usePlayOnView<T extends Element>() {
  const ref = useRef<T>(null);
  const reducedMotion = useReducedMotion();
  const [viewState, setViewState] = useState<PlayState>("finished");

  useEffect(() => {
    const element = ref.current;
    if (!element || reducedMotion) return;
    if (typeof IntersectionObserver === "undefined") return;

    // The observer reports once at the start, so a drawing that is already on screen plays
    // at once, and one that is off screen waits.
    const observer = new IntersectionObserver(
      ([entry]) => {
        // isIntersecting is true for any part on screen, so compare the share.
        if (entry && entry.intersectionRatio >= onScreen) {
          setViewState("playing");
          observer.disconnect();
        } else {
          // A drawing that has played stays played, even if the observer starts again
          // after the reader changes the motion setting.
          setViewState((current) =>
            current === "playing" ? current : "waiting",
          );
        }
      },
      { threshold: onScreen },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [reducedMotion]);

  // Plays the drawing again from the start, for a Replay button. The drawing goes back to
  // its start pose first, and the browser applies that pose, so its CSS animations and
  // transitions start again, as the Replay button in projects-v3.html does.
  function replay() {
    flushSync(() => setViewState("waiting"));
    ref.current?.getBoundingClientRect();
    setViewState("playing");
  }

  // A reader who turns on reduced motion sees every drawing finished at once.
  const state = reducedMotion ? "finished" : viewState;
  return { ref, state, replay };
}
