import { useId, useState, type CSSProperties } from "react";
import { useHydrated } from "@/hooks/useHydrated";
import { monthName, monthsBetween } from "@/lib/months";
import type { Role } from "@/types/content";
import styles from "@/pages/experience/RoleSteps.module.css";

function roleDates(role: Role) {
  return `${monthName(role.start)} – ${monthName(role.end)}`;
}

// Each step is as wide as the time in that role, and rises and darkens with each role, as
// in .ex-rungs in experience.html.
function stepStyle(role: Role, index: number, count: number) {
  const share = count > 1 ? index / (count - 1) : 1;
  return {
    "--months": monthsBetween(role.start, role.end),
    "--rise": `${30 + index * 26}px`,
    "--tone": `${Math.round(30 + share * 70)}%`,
  } as CSSProperties;
}

// The PageSuite roles, from .ex-climb in experience.html. Before the script runs, every
// role shows, oldest first, because the steps need the script (plan section 3.5). Then
// the latest role shows, and a step chooses another. On paper every role shows, without
// the steps.
//
// The heading is the same with and without the script, so test 2 finds it in both. Once
// the steps work, the screen shows the mock-up's instruction in the heading's place, and
// the heading stays for screen readers and for paper.
export function RoleSteps({ roles }: { roles: Role[] }) {
  const hydrated = useHydrated();
  const [chosen, setChosen] = useState(roles.length - 1);
  // Each step's name is its label, as the reader sees it (WCAG 2.5.3). Its description is
  // the role's full title and dates, read from the role itself.
  const idPrefix = useId();
  const titleId = (index: number) => `${idPrefix}-title-${index}`;
  const datesId = (index: number) => `${idPrefix}-dates-${index}`;

  return (
    <div className={styles.roleSteps}>
      <h3 className={hydrated ? styles.heldBack : undefined}>The roles</h3>
      {hydrated && (
        <p className={styles.instruction} data-print="hide">
          Choose a step to read that role
        </p>
      )}
      <div className={styles.climb}>
        {hydrated && (
          <div
            className={styles.steps}
            role="group"
            aria-label="Roles at PageSuite, drawn to scale"
            data-print="hide"
          >
            {roles.map((role, index) => (
              <button
                key={role.title}
                type="button"
                style={stepStyle(role, index, roles.length)}
                aria-pressed={index === chosen}
                aria-describedby={`${titleId(index)} ${datesId(index)}`}
                onClick={() => setChosen(index)}
              >
                <i />
                <b>{role.shortTitle}</b>
              </button>
            ))}
          </div>
        )}
        {roles.map((role, index) => (
          <div
            key={role.title}
            className={styles.role}
            hidden={hydrated && index !== chosen}
          >
            <h4 id={titleId(index)}>{role.title}</h4>
            <p id={datesId(index)} className={styles.when}>
              {roleDates(role)}
            </p>
            <p>{role.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
