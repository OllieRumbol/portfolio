import type { CSSProperties } from "react";
import { Tag } from "@/components/ui/Tag";
import { setupDrawings } from "@/content/claude";
import { usePlayOnView } from "@/hooks/usePlayOnView";
import { RuleFiles } from "@/pages/claude/RuleFiles";
import type { SetupPart } from "@/types/content";
import styles from "@/pages/claude/SetupDrawing.module.css";

type DrawingName = NonNullable<SetupPart["drawing"]>;

// CLAUDE.md got shorter and lost no rule. Each bar is as long as the file was. The bar for
// today shrinks from the first length when it comes on screen.
function Trim() {
  const { ref, state } = usePlayOnView<HTMLDivElement>();
  const [first, today] = setupDrawings.trim;
  const bar = (lines: number) =>
    ({
      width: `${(lines / first.lines) * 100}%`,
      "--start-scale": first.lines / lines,
    }) as CSSProperties;

  return (
    <div ref={ref} data-play={state} className={styles.trim}>
      {setupDrawings.trim.map((length) => (
        <div
          key={length.when}
          className={length === today ? styles.today : undefined}
        >
          <span>{length.when}</span>
          <i aria-hidden="true" style={bar(length.lines)} />
          <span>{length.lines}</span>
        </div>
      ))}
    </div>
  );
}

// A row of steps, from .cl-flow: the last one is the result.
function Flow({ steps }: { steps: readonly string[] }) {
  return (
    <p className={`${styles.flow} mono`}>
      {steps.map((step, index) => (
        <span key={step} className={styles.flowStep}>
          {index > 0 && <i aria-hidden="true">→</i>}
          <span
            className={index === steps.length - 1 ? styles.done : undefined}
          >
            {step}
          </span>
        </span>
      ))}
    </p>
  );
}

// What a reviewer sees, and what it never sees.
function Sees() {
  const { sees, neverSees } = setupDrawings.sees;

  return (
    <div className={styles.sees}>
      <p>
        <b>{sees.name}</b>
        {sees.text}
      </p>
      <p className={styles.never}>
        <b>{neverSees.name}</b>
        <s>{neverSees.text}</s>
      </p>
    </div>
  );
}

// A turn cannot end on code that does not build. The lines appear one at a time when the
// terminal comes on screen.
function Terminal() {
  const { ref, state } = usePlayOnView<HTMLPreElement>();
  const { caption, lines } = setupDrawings.terminal;

  return (
    <>
      <p className={styles.caption}>{caption}</p>
      <pre ref={ref} data-play={state} className={`${styles.terminal} mono`}>
        {lines.map((line, index) => (
          <span key={line.text} className={styles[line.kind]}>
            {index < lines.length - 1 ? `${line.text}\n` : line.text}
          </span>
        ))}
      </pre>
    </>
  );
}

// Every retrospective, with its date.
function Retros() {
  return (
    <ol className={styles.retros}>
      {setupDrawings.retros.map((retro) => (
        <li key={retro.project}>
          {retro.project} <small>{retro.when}</small>
        </li>
      ))}
    </ol>
  );
}

function Plugins() {
  return (
    <p className={`${styles.plugins} mono`}>
      {setupDrawings.plugins.map((plugin) => (
        <Tag key={plugin} name={plugin} />
      ))}
    </p>
  );
}

// The budget on each Azure project.
function Budgets() {
  return (
    <dl className={styles.budgets}>
      {setupDrawings.budgets.map((budget) => (
        <div key={budget.project}>
          <dt>{budget.project}</dt>
          <dd>{budget.text}</dd>
        </div>
      ))}
    </dl>
  );
}

// The drawing for one part of the setup, from .cl-show in claude.html. Each shows something
// real from the setup (spec section 6.5, item 6).
export function SetupDrawing({ name }: { name: DrawingName }) {
  switch (name) {
    case "trim":
      return <Trim />;
    case "rules":
      return <RuleFiles drawing={setupDrawings.rules} />;
    case "flow-planning":
      return <Flow steps={setupDrawings["flow-planning"]} />;
    case "flow-task":
      return <Flow steps={setupDrawings["flow-task"]} />;
    case "sees":
      return <Sees />;
    case "terminal":
      return <Terminal />;
    case "retros":
      return <Retros />;
    case "plugins":
      return <Plugins />;
    case "budgets":
      return <Budgets />;
  }
}
