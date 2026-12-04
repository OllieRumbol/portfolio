import type { CSSProperties } from "react";
import { draughtsCapture } from "@/content/projects";
import type { PlayState } from "@/hooks/usePlayOnView";
import type { Square } from "@/types/content";
import styles from "@/components/drawings/DraughtsCapture.module.css";

type DraughtsCaptureProps = {
  // "waiting" shows the position before the capture. "playing" makes the capture.
  // "finished" shows the position after it.
  state: PlayState;
  // Shown under the board while the drawing waits, for example "Hover to see a capture".
  hint?: string;
};

const sameSquare = (a: Square, b: Square) => a.x === b.x && a.y === b.y;

const at = ({ x, y }: Square) => ({ "--x": x, "--y": y }) as CSSProperties;

// The Draughts Game drawing, from d-modern-v3.html: a light man jumps a dark man and takes
// it, a legal capture under the house rules (spec section 6.1.5, test 17). It is hidden from
// screen readers: the page around it gives it a label, as ProjectCards does.
export function DraughtsCapture({ state, hint }: DraughtsCaptureProps) {
  const { light, dark, move } = draughtsCapture;
  const others = light.filter((square) => !sameSquare(square, move.from));

  // The moving man is drawn where it lands. "waiting" puts it back where it starts.
  const mover = {
    ...at(move.to),
    "--from-x": move.from.x,
    "--from-y": move.from.y,
  } as CSSProperties;

  return (
    <div className={styles.drawing} data-play={state} aria-hidden="true">
      <div className={styles.board}>
        {others.map((square) => (
          <i
            key={`light ${square.x},${square.y}`}
            className={styles.light}
            style={at(square)}
          />
        ))}
        <i className={`${styles.light} ${styles.mover}`} style={mover} />
        {dark.map((square) => (
          <i
            key={`dark ${square.x},${square.y}`}
            className={
              sameSquare(square, move.over)
                ? `${styles.dark} ${styles.taken}`
                : styles.dark
            }
            style={at(square)}
          />
        ))}
      </div>
      {hint && <span className={styles.hint}>{hint}</span>}
    </div>
  );
}
