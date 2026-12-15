import type { CSSProperties } from "react";
import { usePlayOnView } from "@/hooks/usePlayOnView";
import { useToday } from "@/hooks/useToday";
import { laneLabel, nowInYear } from "@/lib/timeline";
import type { Year, YearProject } from "@/types/content";
import styles from "@/pages/experience/YearChart.module.css";

const monthInitials = [
  "J",
  "F",
  "M",
  "A",
  "M",
  "J",
  "J",
  "A",
  "S",
  "O",
  "N",
  "D",
];

type Charted = YearProject & { months: NonNullable<YearProject["months"]> };

function isCharted(project: YearProject): project is Charted {
  return project.months !== undefined;
}

// What the chart shows, for a reader who cannot see it.
function chartLabel(year: Year, projects: Charted[], number: number) {
  const lanes = projects.map(
    (project) => `${project.name}: ${laneLabel(project.months, number)}.`,
  );
  return [`${year.year} projects by month.`, ...lanes].join(" ");
}

// The bar for one project: grid columns are months, so it covers its months exactly.
function Fill({ project, order }: { project: Charted; order: number }) {
  const { start, end, ongoing, phases = 1 } = project.months;
  const style = {
    gridColumn: `${start} / ${end + 1}`,
    "--delay": `${order * 150}ms`,
    "--phases": phases,
  } as CSSProperties;
  const className = [
    styles.fill,
    ongoing ? styles.ongoing : "",
    phases > 1 ? styles.phases : "",
  ].join(" ");

  return (
    <div className={className} style={style}>
      {phases > 1 &&
        Array.from({ length: phases }, (_, phase) => <i key={phase} />)}
    </div>
  );
}

// The year's projects across its months, from .ex-gantt in experience.html. "Now" is
// marked inside each track, so the line never crosses text, with its label on its own row.
// It shows only while the reader's month is in this year (plan section 3.5). The bars
// draw once when the chart comes on screen.
export function YearChart({ year }: { year: Year }) {
  const today = useToday();
  const { ref, state } = usePlayOnView<HTMLDivElement>();
  const number = Number(year.year);
  const projects = year.projects.filter(isCharted);
  const now = nowInYear(today, number);
  const nowStyle =
    now === null
      ? undefined
      : ({ "--now": `${(now * 100).toFixed(2)}%` } as CSSProperties);

  return (
    <div
      ref={ref}
      data-play={state}
      className={`${styles.chart} ${now === null ? "" : styles.withNow}`}
      style={nowStyle}
      role="img"
      aria-label={chartLabel(year, projects, number)}
    >
      <div className={styles.months} aria-hidden="true">
        {monthInitials.map((initial, index) => (
          <span key={index}>{initial}</span>
        ))}
      </div>
      {projects.map((project, order) => (
        <div key={project.name} className={styles.lane}>
          <div className={styles.name}>
            <b>{project.name}</b>
            <span>{laneLabel(project.months, number)}</span>
          </div>
          <div className={styles.track}>
            <Fill project={project} order={order} />
          </div>
        </div>
      ))}
      {now !== null && (
        <div className={styles.nowRow} aria-hidden="true">
          <span>Now</span>
        </div>
      )}
    </div>
  );
}
