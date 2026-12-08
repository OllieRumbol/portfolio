import { usePlayOnView } from "@/hooks/usePlayOnView";
import type { workLoop } from "@/content/claude";
import styles from "@/pages/claude/WorkLoop.module.css";

type WorkLoopProps = { loop: typeof workLoop };

// The way of working, from .cl-loop in claude.html (spec section 6.1.6, item 1). The setup
// feeds six steps, and the retrospective closes the loop back to the setup. It plays once
// when it comes on screen: each step lights in turn, the reviewers appear, then the
// retrospective feeds the setup.
export function WorkLoop({ loop }: WorkLoopProps) {
  const { ref, state } = usePlayOnView<HTMLElement>();

  return (
    <section
      ref={ref}
      data-play={state}
      className={styles.loop}
      aria-label={loop.label}
    >
      <p className={styles.setup}>
        <strong>{loop.setup.name}</strong>
        <span>{loop.setup.text}</span>
      </p>
      <div className={styles.feeds} aria-hidden="true">
        {loop.steps.map((step) => (
          <i key={step.name} />
        ))}
      </div>
      <ol className={styles.steps}>
        {loop.steps.map((step, index) => (
          <li key={step.name} className={styles.step}>
            <b>
              <span className={styles.number} aria-hidden="true">
                {index + 1}
              </span>
              {step.name}
            </b>
            <small>{step.note}</small>
            {step.reviewers && (
              <span className={styles.reviewers}>
                {step.reviewers.map((reviewer) => (
                  <span key={reviewer}>{reviewer}</span>
                ))}
              </span>
            )}
          </li>
        ))}
      </ol>
      <svg
        className={styles.return}
        viewBox="0 0 1000 44"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          vectorEffect="non-scaling-stroke"
          d="M916 0 V24 Q916 36 900 36 H100 Q84 36 84 24 V0"
        />
      </svg>
      <p className={styles.closing}>
        <b>{loop.closing.lead}</b>
        {loop.closing.text}
      </p>
    </section>
  );
}
