import { useId, useState, type KeyboardEvent } from "react";
import { useHydrated } from "@/hooks/useHydrated";
import { YearChart } from "@/pages/experience/YearChart";
import type { Year } from "@/types/content";
import styles from "@/pages/experience/YearView.module.css";

function yearName(year: Year) {
  return year.year === "earlier" ? "Earlier" : year.year;
}

// The keys that move between tabs, as in the WAI-ARIA tabs pattern.
function nextIndex(key: string, index: number, count: number) {
  switch (key) {
    case "ArrowRight":
      return (index + 1) % count;
    case "ArrowLeft":
      return (index - 1 + count) % count;
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return null;
  }
}

// One year of projects: its heading, the chart if it has months, and a card for each
// project. "Earlier" spans several years, so it has no chart.
function YearPanel({ year }: { year: Year }) {
  const charted =
    year.year !== "earlier" && year.projects.some((project) => project.months);

  return (
    <>
      <div className={styles.head}>
        <b>{year.heading}</b>
        <span>{year.aside}</span>
      </div>
      {charted && <YearChart year={year} />}
      <ul className={styles.cards}>
        {year.projects.map((project) => (
          <li key={project.name}>
            <b>{project.name}</b>
            <span>{project.text}</span>
            {project.note && <small>{project.note}</small>}
          </li>
        ))}
      </ul>
    </>
  );
}

// The Logistics UK projects, one tab for each year, from .ex-years in experience.html.
// Before the script runs, every year shows under its own label, because the tabs need the
// script (plan section 3.5). Then the newest year shows, and the tabs choose another. The
// labels stay in the page for print, where every panel shows.
export function YearView({ years }: { years: Year[] }) {
  const hydrated = useHydrated();
  const [chosen, setChosen] = useState(years[0]?.year);
  const id = useId();
  const tabId = (year: Year) => `${id}-tab-${year.year}`;
  const panelId = (year: Year) => `${id}-panel-${year.year}`;

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = nextIndex(event.key, index, years.length);
    if (next === null) return;
    event.preventDefault();

    const year = years[next];
    if (!year) return;
    setChosen(year.year);
    document.getElementById(tabId(year))?.focus();
  }

  return (
    <div>
      {hydrated && (
        <div
          className={styles.tabs}
          role="tablist"
          aria-label="Choose a year"
          data-print="hide"
        >
          {years.map((year, index) => {
            const selected = year.year === chosen;
            return (
              <button
                key={year.year}
                id={tabId(year)}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={panelId(year)}
                tabIndex={selected ? 0 : -1}
                onClick={() => setChosen(year.year)}
                onKeyDown={(event) => moveFocus(event, index)}
              >
                {yearName(year)}
              </button>
            );
          })}
        </div>
      )}
      <div className={styles.panels}>
        {years.map((year) => (
          <div
            key={year.year}
            id={panelId(year)}
            className={styles.year}
            role={hydrated ? "tabpanel" : undefined}
            aria-labelledby={hydrated ? tabId(year) : undefined}
            tabIndex={hydrated ? 0 : undefined}
            hidden={hydrated && year.year !== chosen}
          >
            <h4
              className={`${styles.label} ${hydrated ? styles.printOnly : ""}`}
            >
              {yearName(year)}
            </h4>
            <YearPanel year={year} />
          </div>
        ))}
      </div>
    </div>
  );
}
