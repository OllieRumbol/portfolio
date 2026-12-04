import { useId, useState } from "react";
import { Link as RouterLink } from "react-router";
import { Tick } from "@/components/drawings/Tick";
import { useHydrated } from "@/hooks/useHydrated";
import { usePlayOnView } from "@/hooks/usePlayOnView";
import type {
  ClaudeTeaserContent,
  PullRequestCard,
  WorkStep,
} from "@/types/content";
import styles from "@/pages/home/ClaudeTeaser.module.css";

type StepNoteProps = {
  steps: WorkStep[];
  chosen: WorkStep | null;
  prompt: string;
};

// The box under the steps. Before the script runs, it lists every step's note, so a reader
// without JavaScript gets them all (plan section 3.5). Then it shows the step the reader
// chose, and says so to a screen reader. The list stays in the page, hidden, because paper
// cannot point at a step: the print styles show it in place of the box.
function StepNote({ steps, chosen, prompt }: StepNoteProps) {
  const hydrated = useHydrated();

  return (
    <>
      {hydrated && (
        <p className={`${styles.note} ${styles.chosenNote}`} aria-live="polite">
          {chosen ? (
            <>
              <strong>{`${chosen.name}. `}</strong>
              {chosen.note}
            </>
          ) : (
            prompt
          )}
        </p>
      )}
      <ul className={`${styles.note} ${styles.notes}`} hidden={hydrated}>
        {steps.map((step) => (
          <li key={step.name}>
            <strong>{`${step.name}. `}</strong>
            {step.note}
          </li>
        ))}
      </ul>
    </>
  );
}

// The pull request card. Its commits tick in order when it comes on screen.
function PullRequest({ pullRequest }: { pullRequest: PullRequestCard }) {
  const { ref, state } = usePlayOnView<HTMLOListElement>();

  return (
    <aside className={styles.pr} aria-label={pullRequest.label}>
      <div className={styles.prHead}>
        <span className={`${styles.repository} mono`}>
          {pullRequest.repository}
        </span>
        <span className="mono">#{pullRequest.number}</span>
        <span className={styles.merged}>
          <Tick weight={3} />
          Merged
        </span>
      </div>
      <div className={styles.prBody}>
        <p className={styles.prTitle}>{pullRequest.title}</p>
        <span className={`${styles.branch} mono`}>{pullRequest.branch}</span>
        <ol ref={ref} data-play={state} className={styles.commits}>
          {pullRequest.commits.map((commit) => (
            <li key={commit.message}>
              <span className={styles.tick}>
                <Tick />
              </span>
              {commit.message}
              <small>{commit.note}</small>
            </li>
          ))}
        </ol>
      </div>
      <p className={styles.prFoot}>{pullRequest.footnote}</p>
    </aside>
  );
}

// How the owner works with Claude, from the .split section of d-modern-v3.html (spec
// section 6.5, item 5). Each step explains itself when the reader points at it, focuses it
// or taps it. The line that joins the steps draws itself when it comes on screen.
export function ClaudeTeaser({ teaser }: { teaser: ClaudeTeaserContent }) {
  const [chosen, setChosen] = useState<WorkStep | null>(null);
  const { ref, state } = usePlayOnView<HTMLOListElement>();
  const headingId = useId();

  return (
    <section className={styles.teaser} aria-labelledby={headingId}>
      <div>
        <p className={styles.kicker}>{teaser.kicker}</p>
        <h2 id={headingId} className={styles.heading}>
          {teaser.heading}
        </h2>
        <p className={styles.about}>{teaser.about}</p>
        <ol ref={ref} data-play={state} className={styles.steps}>
          {teaser.steps.map((step) => (
            <li key={step.name}>
              <button
                type="button"
                className={styles.step}
                onMouseEnter={() => setChosen(step)}
                onFocus={() => setChosen(step)}
                onClick={() => setChosen(step)}
              >
                <span className={styles.node}>
                  <Tick weight={3} />
                </span>
                {step.name}
              </button>
            </li>
          ))}
        </ol>
        <StepNote steps={teaser.steps} chosen={chosen} prompt={teaser.prompt} />
        <RouterLink className={styles.more} to={teaser.more.href}>
          {teaser.more.label}
        </RouterLink>
      </div>
      <PullRequest pullRequest={teaser.pullRequest} />
    </section>
  );
}
