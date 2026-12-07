import type { CSSProperties } from "react";
import { usePlayOnView } from "@/hooks/usePlayOnView";
import type { Grade } from "@/types/content";
import styles from "@/pages/experience/GradeChart.module.css";

// The mark for a first-class degree in the UK, and the range the bars show, as in
// .ex-grades in experience.html.
const firstClassMark = 70;
const lowestMark = 50;
const highestMark = 90;

// How high a mark sits in the chart, from 0 to 1.
function height(mark: number) {
  return (mark - lowestMark) / (highestMark - lowestMark);
}

// What the chart shows, for a reader who cannot see it.
function chartLabel(grades: Grade[]) {
  const marks = grades.map(
    (grade) => `${grade.year.toLowerCase()} ${grade.mark}%`,
  );
  const allFirsts = grades.every((grade) => grade.mark > firstClassMark);
  const summary = allFirsts
    ? ` Every year is above the first-class mark of ${firstClassMark}%.`
    : "";
  return `Grades by year: ${marks.join(", ")}.${summary}`;
}

// The degree's grade for each year, against the mark for a first. The bars rise once when
// the chart comes on screen.
export function GradeChart({ grades }: { grades: Grade[] }) {
  const { ref, state } = usePlayOnView<HTMLDivElement>();
  const lineStyle = {
    "--line-at": height(firstClassMark),
  } as CSSProperties;

  return (
    <>
      <div
        ref={ref}
        data-play={state}
        className={styles.chart}
        style={lineStyle}
        role="img"
        aria-label={chartLabel(grades)}
      >
        {grades.map((grade, order) => (
          <div
            key={grade.year}
            className={`${styles.grade} ${grade.placement ? styles.placement : ""}`}
          >
            <b>{grade.mark}%</b>
            <div className={styles.plot}>
              <i
                style={
                  {
                    "--height": height(grade.mark),
                    "--delay": `${order * 120}ms`,
                  } as CSSProperties
                }
              />
            </div>
            <span>{grade.year}</span>
          </div>
        ))}
      </div>
      <p className={styles.legend}>
        <i />
        {`${firstClassMark}%, the mark for a first. The bars start at ${lowestMark}%.`}
      </p>
    </>
  );
}
