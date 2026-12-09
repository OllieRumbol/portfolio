import { useEffect, useState } from "react";
import { usePlayOnView, type PlayState } from "@/hooks/usePlayOnView";
import type { results as claudeResults } from "@/content/claude";
import styles from "@/pages/claude/ResultsGrid.module.css";

type ResultsGridProps = { results: typeof claudeResults };

// The time the numbers take to count up, as in claude.html.
const countTime = 1100;

const numberFormat = new Intl.NumberFormat("en-GB");

// The share of each number to show: 0 at the start of the count, 1 at the end. The count
// eases out, as in claude.html. A grid that is not playing shows its real numbers.
function useCountProgress(state: PlayState) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (state !== "playing") return;

    let frame = 0;
    const started = performance.now();
    function step(now: number) {
      // A frame's time can be a little before `started`, so the count never goes below 0.
      const done = Math.min(Math.max((now - started) / countTime, 0), 1);
      setProgress(done);
      if (done < 1) frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [state]);

  if (state !== "playing") return 1;
  return 1 - (1 - progress) ** 3;
}

// The counted results, from .cl-stats in claude.html (spec section 6.1.6, item 3). When the
// grid comes on screen, the numbers count up from zero and the bar of review findings
// grows. The pre-rendered page, and a reader with reduced motion, see the real numbers.
export function ResultsGrid({ results }: ResultsGridProps) {
  const { ref, state } = usePlayOnView<HTMLUListElement>();
  const progress = useCountProgress(state);

  return (
    <div>
      <ul ref={ref} data-play={state} className={styles.stats}>
        {results.stats.map((stat) => (
          <li
            key={stat.label}
            className={
              stat.split ? `${styles.stat} ${styles.wide}` : styles.stat
            }
          >
            <b className={styles.value}>
              {numberFormat.format(Math.round(stat.count * progress))}
            </b>
            <span className={styles.label}>{stat.label}</span>
            {stat.split && (
              <>
                {/* The key below says the same in words. */}
                <span className={styles.split} aria-hidden="true">
                  <i
                    className={styles.fixed}
                    style={{ flexGrow: stat.split.fixed }}
                  />
                  <i
                    className={styles.declined}
                    style={{ flexGrow: stat.split.declined }}
                  />
                </span>
                <span className={styles.key}>
                  <span>
                    <b>{numberFormat.format(stat.split.fixed)}</b>{" "}
                    {stat.split.fixedLabel}
                  </span>
                  <span>
                    <b>{numberFormat.format(stat.split.declined)}</b>{" "}
                    {stat.split.declinedLabel}
                  </span>
                </span>
              </>
            )}
          </li>
        ))}
      </ul>
      <p className={styles.counted}>{results.counted}</p>
    </div>
  );
}
