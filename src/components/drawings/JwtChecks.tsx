import { Tick } from "@/components/drawings/Tick";
import { jwtDrawing } from "@/content/projects";
import type { PlayState } from "@/hooks/usePlayOnView";
import styles from "@/components/drawings/JwtChecks.module.css";

type JwtChecksProps = {
  // "waiting" shows the token. "playing" folds it away and ticks the four checks in turn.
  // "finished" shows the checks ticked.
  state: PlayState;
  // Shown while the drawing waits, for example "Hover to validate".
  hint?: string;
};

// The JWT Validator drawing, from d-modern-v3.html: a token passes the library's four
// checks, by their real method names (spec section 6.5, item 6). It is hidden from screen
// readers: the page around it gives it a label, as ProjectCards does.
export function JwtChecks({ state, hint }: JwtChecksProps) {
  const { token, checks, result } = jwtDrawing;

  return (
    <div className={styles.jwt} data-play={state} aria-hidden="true">
      {/* Once the checks have run, the token is a used, made-up string, and the checks and
          the result carry the meaning. Then it is decoration (WCAG 1.4.3), so it can fade
          below the contrast minimum. While it waits, it is the drawing, at full colour. */}
      <div
        className={`mono ${styles.token}`}
        data-decorative={state === "waiting" ? undefined : ""}
      >
        <b className={styles.header}>{token.header}</b>.
        <b className={styles.payload}>{token.payload}</b>.
        <b className={styles.signature}>{token.signature}</b>
      </div>
      <ul className={`mono ${styles.checks}`}>
        {checks.map((check) => (
          <li key={check}>
            <span className={styles.tick}>
              <Tick />
            </span>
            {check}
          </li>
        ))}
      </ul>
      <span className={styles.result}>
        <Tick weight={3} />
        {result}
      </span>
      {hint && <span className={styles.hint}>{hint}</span>}
    </div>
  );
}
