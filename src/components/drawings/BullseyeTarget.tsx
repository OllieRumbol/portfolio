import type { PlayState } from "@/hooks/usePlayOnView";
import styles from "@/components/drawings/BullseyeTarget.module.css";

// Where the arrow lands. Its tip is at 0,0 in its own drawing, which is drawn pointing
// left: each place moves the tip there and turns the shaft. The home title's arrow hits
// the centre. The not-found page's arrow misses it, and lands in the outer ring, from
// .bull in not-found.html.
const landings = {
  centre: "translate(150 150) rotate(-38) scale(1.9)",
  outerRing: "translate(220 80) rotate(-15) scale(1.9)",
};

type BullseyeTargetProps = {
  // How the arrow shows: "playing" flies it in once, "finished" shows it landed.
  state: PlayState;
  // Each new number draws the arrow again, so a playing arrow flies again.
  shot: number;
  landing?: keyof typeof landings;
  className?: string;
  // A class for the landed arrow, so a page can set its own landing in CSS.
  arrowClassName?: string;
};

// A target of three rings, and an arrow that lands in it. From the title in
// docs/design/mockups/d-modern-v3.html.
export function BullseyeTarget({
  state,
  shot,
  landing = "centre",
  className = "",
  arrowClassName,
}: BullseyeTargetProps) {
  return (
    <svg
      className={`${styles.target} ${className}`.trim()}
      viewBox="0 0 300 300"
      aria-hidden="true"
      data-play={state}
    >
      <g key={shot}>
        <g className={styles.rings}>
          <circle
            className={styles.ring}
            cx="150"
            cy="150"
            r="118"
            opacity="0.1"
          />
          <circle
            className={styles.ring}
            cx="150"
            cy="150"
            r="88"
            opacity="0.17"
          />
          <circle
            className={styles.ring}
            cx="150"
            cy="150"
            r="58"
            opacity="0.28"
          />
          <circle className={styles.centre} cx="150" cy="150" r="7" />
        </g>
        <g transform={landings[landing]} className={arrowClassName}>
          <g className={styles.flight}>
            <line className={styles.shaft} x1="8" y1="0" x2="66" y2="0" />
            <path className={styles.point} d="M0 0 L11 -4.2 L9 0 L11 4.2 Z" />
            <path className={styles.vane} d="M48 -1 L54 -7 L66 -7 L60 -1 Z" />
            <path className={styles.vane} d="M48 1 L54 7 L66 7 L60 1 Z" />
            <line className={styles.shaft} x1="66" y1="-2.4" x2="66" y2="2.4" />
          </g>
        </g>
      </g>
    </svg>
  );
}
