import type { CSSProperties } from "react";
import { Tick } from "@/components/drawings/Tick";
import { portfolioDrawing } from "@/content/projects";
import type { PlayState } from "@/hooks/usePlayOnView";
import styles from "@/components/drawings/PortfolioBuild.module.css";

type PortfolioBuildProps = {
  // "waiting" shows the stages without their ticks. "playing" ticks the done stages in turn
  // and rings the current one. "finished" shows the ticks.
  state: PlayState;
};

// When the first tick shows, and the time between ticks, in seconds.
const firstTick = 0.2;
const tickGap = 0.2;

// The Portfolio drawing, from .track5 in projects-v3.html: where this site is in its own
// process. The stages before the current one are done, and the ones after it are to come.
export function PortfolioBuild({ state }: PortfolioBuildProps) {
  const { stages, current } = portfolioDrawing;
  const currentIndex = stages.findIndex((stage) => stage.name === current);

  return (
    <ol className={styles.track} data-play={state} aria-hidden="true">
      {stages.map((stage, index) => {
        let progress = styles.next;
        if (index < currentIndex) progress = styles.done;
        else if (index === currentIndex) progress = styles.now;
        const at = `${(firstTick + tickGap * index).toFixed(1)}s`;

        return (
          <li
            key={stage.name}
            className={progress}
            style={{ "--at": at } as CSSProperties}
          >
            <span className={styles.dot}>
              {index < currentIndex && <Tick />}
            </span>
            {stage.name}
            <small>{stage.note}</small>
          </li>
        );
      })}
    </ol>
  );
}
