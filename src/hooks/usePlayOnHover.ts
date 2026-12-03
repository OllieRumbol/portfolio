import { useState, type FocusEvent, type PointerEvent } from "react";
import type { PlayState } from "@/hooks/usePlayOnView";
import { useReducedMotion } from "@/hooks/useReducedMotion";

// Plays a drawing each time the reader points at its card, focuses it or taps it (spec
// section 6.5, item 6). Spread `handlers` on the card and put `state` in the drawing's
// data-play attribute.
//
// Like usePlayOnView, the drawing is finished in the pre-rendered HTML, with reduced motion,
// and in a browser without IntersectionObserver (plan sections 3.5 and 4). So every drawing
// shows the same way in each of those cases, whether it plays on screen or on hover.
export function usePlayOnHover() {
  const reducedMotion = useReducedMotion();
  const [playing, setPlaying] = useState(false);

  // The server snapshot of useReducedMotion is true, so the pre-rendered HTML and the
  // hydration render are both finished, whatever this browser has.
  const still = reducedMotion || typeof IntersectionObserver === "undefined";

  let state: PlayState = "waiting";
  if (still) state = "finished";
  else if (playing) state = "playing";

  const handlers = {
    onPointerEnter: () => setPlaying(true),
    // A finger leaves the screen as soon as it taps, so only a mouse that moves away
    // stops the drawing. A tap stops it when the reader taps somewhere else (onBlur).
    onPointerLeave: (event: PointerEvent) => {
      if (event.pointerType === "mouse") setPlaying(false);
    },
    onFocus: () => setPlaying(true),
    // Only when focus leaves the card, not when it moves inside it.
    onBlur: (event: FocusEvent) => {
      const next = event.relatedTarget;
      if (!(next instanceof Node && event.currentTarget.contains(next))) {
        setPlaying(false);
      }
    },
  };

  return { state, handlers };
}
