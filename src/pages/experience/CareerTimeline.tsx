import type { CSSProperties } from "react";
import { useToday } from "@/hooks/useToday";
import { blockDates, blockMonths } from "@/lib/months";
import { timelineMarks } from "@/lib/timeline";
import type { CareerBlock } from "@/types/content";
import styles from "@/pages/experience/CareerTimeline.module.css";

// A custom property for a block's size, which CSSProperties does not list.
function sized(months: number) {
  return { "--months": months } as CSSProperties;
}

// The career, drawn to scale, from .ex-time in experience.html (spec section 6.5, item 6).
// Each block is as wide as the time it lasted, and links to its section below. The marks
// under it sit in a row of cells as wide as the blocks, so each year falls inside the
// right block. "Now" is drawn at the build month in the pre-rendered HTML and at the
// reader's month after hydration (plan section 3.5).
export function CareerTimeline({ blocks }: { blocks: CareerBlock[] }) {
  const today = useToday();
  const marks = timelineMarks(blocks, today);

  return (
    <section className={styles.time} aria-label="Career, drawn to scale">
      <ol className={styles.bar}>
        {blocks.map((block) => (
          <li key={block.anchor} style={sized(blockMonths(block, today))}>
            <a
              className={`${styles.block} ${styles[block.kind] ?? ""}`}
              href={`#${block.anchor}`}
            >
              <strong>{block.title}</strong>
              <span>{block.place}</span>
              <small>{blockDates(block)}</small>
            </a>
          </li>
        ))}
      </ol>
      <div className={styles.marks} aria-hidden="true">
        {blocks.map((block, index) => (
          <span
            key={block.anchor}
            className={styles.cell}
            style={sized(blockMonths(block, today))}
          >
            {marks
              .filter((mark) => mark.block === index)
              .map((mark) => (
                <span
                  key={mark.label}
                  className={mark.now ? styles.today : styles.mark}
                  style={{ left: `${(mark.share * 100).toFixed(2)}%` }}
                >
                  {mark.label}
                </span>
              ))}
          </span>
        ))}
      </div>
    </section>
  );
}
