import { useState } from "react";
import { BullseyeTarget } from "@/components/drawings/BullseyeTarget";
import { usePlayOnView } from "@/hooks/usePlayOnView";
import styles from "@/pages/not-found/MissedTarget.module.css";

// The 404, with the home title's target on its 0. The arrow misses the centre and lands
// in the outer ring, when the page loads and again when the reader hovers over the 404
// (spec section 6.5, item 5). The page heading says "Page not found", so the drawing is
// hidden from screen readers.
export function MissedTarget() {
  const { ref, state } = usePlayOnView<HTMLParagraphElement>();
  const [shot, setShot] = useState(0);

  return (
    <p
      ref={ref}
      className={styles.code}
      aria-hidden="true"
      onMouseEnter={() => setShot((count) => count + 1)}
    >
      <span>4</span>
      <span className={styles.zero}>
        0
        <BullseyeTarget
          className={styles.target}
          state={state}
          shot={shot}
          landing="outerRing"
        />
      </span>
      <span>4</span>
    </p>
  );
}
