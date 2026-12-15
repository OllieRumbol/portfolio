import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
} from "react";
import type { PlayState } from "@/hooks/usePlayOnView";
import { useReducedMotion } from "@/hooks/useReducedMotion";

// Plays a drawing each time the reader points at its card, focuses it or taps it (spec
// section 6.5, item 6). Spread `cardProps` on the card and put `state` in the drawing's
// data-play attribute.
//
// Like usePlayOnView, the drawing is finished in the pre-rendered HTML, with reduced motion,
// and in a browser without IntersectionObserver (plan sections 3.5 and 4). So every drawing
// shows the same way in each of those cases, whether it plays on screen or on hover.
export function usePlayOnHover() {
  const reducedMotion = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  const card = useRef<HTMLElement>(null);

  // A tap on the card's text plays the drawing but gives nothing focus, so no blur stops
  // it. While it plays, a press anywhere outside the card stops it, as a tap elsewhere
  // ends a hover on a touch screen.
  useEffect(() => {
    if (!playing) return;

    function stopOutside(event: globalThis.PointerEvent) {
      const inside =
        event.target instanceof Node && card.current?.contains(event.target);
      if (!inside) setPlaying(false);
    }

    document.addEventListener("pointerdown", stopOutside);
    return () => document.removeEventListener("pointerdown", stopOutside);
  }, [playing]);

  // The server snapshot of useReducedMotion is true, so the pre-rendered HTML and the
  // hydration render are both finished, whatever this browser has.
  const still = reducedMotion || typeof IntersectionObserver === "undefined";

  let state: PlayState = "waiting";
  if (still) state = "finished";
  else if (playing) state = "playing";

  const cardProps = {
    ref: card,
    onPointerEnter: () => setPlaying(true),
    // A finger leaves the screen as soon as it taps, so only a mouse that moves away stops
    // the drawing, and only when nothing in the card has focus.
    onPointerLeave: (event: PointerEvent<HTMLElement>) => {
      const focusInside = event.currentTarget.contains(document.activeElement);
      if (event.pointerType === "mouse" && !focusInside) setPlaying(false);
    },
    onFocus: () => setPlaying(true),
    // Only when focus leaves the card, not when it moves inside it.
    onBlur: (event: FocusEvent<HTMLElement>) => {
      const next = event.relatedTarget;
      if (!(next instanceof Node && event.currentTarget.contains(next))) {
        setPlaying(false);
      }
    },
  };

  return { state, cardProps };
}
