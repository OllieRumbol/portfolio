import { SetupDrawing } from "@/pages/claude/SetupDrawing";
import type { SetupPart as SetupPartContent } from "@/types/content";
import styles from "@/pages/claude/SetupPart.module.css";

type SetupPartProps = { part: SetupPartContent };

// One part of the setup, from .cl-part in claude.html: the decision, the reason for it, its
// drawing and a short extract from the real file (spec section 6.1.6, items 2 and 6).
export function SetupPart({ part }: SetupPartProps) {
  return (
    <article className={styles.part}>
      <header className={styles.header}>
        <h3>{part.title}</h3>
        <span>{part.meta}</span>
      </header>
      {part.origin && <p className={styles.origin}>{part.origin}</p>}
      <p className={styles.decision}>{part.decision}</p>
      <p className={styles.reason}>{part.reason}</p>
      {part.drawing && (
        <div className={styles.drawing}>
          <SetupDrawing name={part.drawing} />
        </div>
      )}
      {part.extract && (
        <figure className={styles.extract}>
          <blockquote>{`“${part.extract.text}”`}</blockquote>
          <figcaption>
            <cite>{part.extract.source}</cite>
          </figcaption>
        </figure>
      )}
    </article>
  );
}
