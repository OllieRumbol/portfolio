import { Tick } from "@/components/drawings/Tick";
import { Tag } from "@/components/ui/Tag";
import { usePlayOnView } from "@/hooks/usePlayOnView";
import { CodeText } from "@/pages/projects/CodeText";
import type { CaseStudy, Part } from "@/types/content";
import styles from "@/pages/projects/HowItsBuilt.module.css";

type HowItsBuiltProps = Pick<CaseStudy, "parts" | "lanes">;

type PartNodeProps = { part: Part };

// One part of the diagram: what it does, its technology, and what runs inside it.
function PartNode({ part }: PartNodeProps) {
  const { inner } = part;

  return (
    <div className={styles.node}>
      <h4>{part.title}</h4>
      <p>
        <CodeText text={part.text} />
      </p>
      <div className={styles.tags}>
        {part.tags.map((tag) => (
          <Tag key={tag} name={tag} />
        ))}
      </div>
      {part.where && (
        <span className={styles.where}>
          <CodeText text={part.where} />
        </span>
      )}
      {inner && (
        <div className={styles.inner}>
          <h5>{inner.title}</h5>
          {inner.text && <p>{inner.text}</p>}
          {inner.tags && (
            <div className={styles.tags}>
              {inner.tags.map((tag) => (
                <Tag key={tag} name={tag} />
              ))}
            </div>
          )}
          {inner.steps && (
            <ul className={styles.steps}>
              {inner.steps.map((step) => (
                <li key={step}>
                  <span className={styles.tick}>
                    <Tick />
                  </span>
                  {step}
                </li>
              ))}
            </ul>
          )}
          {inner.timeLimit && (
            <div className={styles.timeLimit}>
              <div className={styles.bar} aria-hidden="true">
                <i />
              </div>
              <div className={styles.barLabel}>
                <span>{inner.timeLimit.label}</span>
                <span>{inner.timeLimit.value}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// "How it's built", from .hb-flow in projects-v3.html: two parts, with the request going
// over the top lane and the answer coming back on the lower one (spec section 6.1.5,
// item 2). When it comes on screen, a dot carries the request across, the inner steps tick
// and the time bar fills, then a dot carries the answer back (plan section 3.6).
export function HowItsBuilt({ parts, lanes }: HowItsBuiltProps) {
  const { ref, state } = usePlayOnView<HTMLDivElement>();
  const [first, second] = parts;

  return (
    <div ref={ref} className={styles.flow} data-play={state}>
      <PartNode part={first} />
      <div className={styles.wire}>
        <div className={`${styles.lane} ${styles.request}`}>
          <span>{lanes.request}</span>
          <i className={styles.packet} />
        </div>
        <div className={`${styles.lane} ${styles.response}`}>
          <span>{lanes.response}</span>
          <i className={styles.packet} />
        </div>
      </div>
      <PartNode part={second} />
    </div>
  );
}
