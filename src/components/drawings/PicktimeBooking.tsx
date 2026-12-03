import type { CSSProperties } from "react";
import { Tick } from "@/components/drawings/Tick";
import { picktimeDrawing } from "@/content/projects";
import type { PlayState } from "@/hooks/usePlayOnView";
import styles from "@/components/drawings/PicktimeBooking.module.css";

type PicktimeBookingProps = {
  // "waiting" shows the grid at 00:04. "playing" runs the booking, one hour at a time.
  // "finished" shows the three hours booked.
  state: PlayState;
  // Shown under the grid while the drawing waits, for example "Hover to run it".
  hint?: string;
};

// When the first step of the run happens, and the time between steps, in seconds.
const firstStep = 0.7;
const stepGap = 0.4;

// Each cell of the grid, and when the run reaches it. A step is a booking, or a refusal
// where the preferred target is taken.
function gridRows() {
  const { targets, preferred, hours } = picktimeDrawing;
  let step = 0;
  const nextStep = () => `${(firstStep + stepGap * step++).toFixed(2)}s`;

  const rows = hours.map((hour) => ({
    time: hour.time,
    cells: targets.map((target) => {
      const taken = hour.taken.includes(target);
      const refused = taken && target === preferred[0];
      const booked = target === hour.booked;
      return {
        target,
        taken,
        booked,
        refused,
        at: refused || booked ? nextStep() : undefined,
      };
    }),
  }));
  // The steps run left to right in each hour, so a refusal comes before its booking.
  return { rows, done: nextStep() };
}

// The Picktime Automation drawing, from d-modern-v3.html: at 00:05 London time the run
// books three hours, seven days ahead. Where 2b is taken, it books 3a (spec section 6.5,
// item 6, and the PicktimeAutomation README).
export function PicktimeBooking({ state, hint }: PicktimeBookingProps) {
  const { before, runsAt, zone, ahead, result, targets, preferred } =
    picktimeDrawing;
  const { rows, done } = gridRows();

  return (
    <div
      className={styles.slots}
      data-play={state}
      style={{ "--targets": targets.length, "--done": done } as CSSProperties}
      aria-hidden="true"
    >
      <div className={styles.head}>
        <span>
          <span className={`mono ${styles.clock}`}>
            <b className={styles.before}>{before}</b>
            <b className={styles.after}>{runsAt}</b>
          </span>
          {zone}
        </span>
        <span>{ahead}</span>
      </div>
      <div className={`mono ${styles.faces}`}>
        <span />
        {targets.map((target) => (
          <span
            key={target}
            className={
              preferred.includes(target)
                ? `${styles.face} ${styles.mine}`
                : styles.face
            }
          >
            {target}
          </span>
        ))}
        {rows.map((row) => [
          <span key={row.time}>{row.time}</span>,
          ...row.cells.map((cell) => (
            <span
              key={`${row.time} ${cell.target}`}
              className={[
                styles.cell,
                cell.taken && styles.taken,
                cell.refused && styles.refused,
                cell.booked && styles.booked,
              ]
                .filter(Boolean)
                .join(" ")}
              style={
                cell.at ? ({ "--at": cell.at } as CSSProperties) : undefined
              }
            >
              {cell.booked && <Tick />}
            </span>
          )),
        ])}
      </div>
      <div className={styles.foot}>
        {hint && <span className={styles.hint}>{hint}</span>}
        <span className={styles.result}>
          <Tick weight={3} />
          {result}
        </span>
      </div>
    </div>
  );
}
