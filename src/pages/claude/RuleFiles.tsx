import { useState } from "react";
import type { setupDrawings } from "@/content/claude";
import styles from "@/pages/claude/RuleFiles.module.css";

type RuleFilesProps = { drawing: (typeof setupDrawings)["rules"] };

// The rules drawing, from .cl-files and .cl-rules in claude.html. Pointing at a file,
// focusing it or tapping it lights the one rule that loads for it. The first file is chosen
// in the pre-rendered HTML, so the drawing makes sense before the script runs.
export function RuleFiles({ drawing }: RuleFilesProps) {
  const [chosen, setChosen] = useState<(typeof drawing.files)[number]>(
    drawing.files[0],
  );

  return (
    <div>
      <div className={styles.files} role="group" aria-label={drawing.label}>
        {drawing.files.map((file) => (
          <button
            key={file.name}
            type="button"
            aria-pressed={file === chosen}
            onMouseEnter={() => setChosen(file)}
            onFocus={() => setChosen(file)}
            onClick={() => setChosen(file)}
          >
            {file.name}
          </button>
        ))}
      </div>
      <p className={styles.loads} aria-hidden="true">
        {drawing.loads}
      </p>
      <ul className={styles.rules}>
        {drawing.rules.map((rule) => (
          <li
            key={rule}
            className={rule === chosen.rule ? styles.on : undefined}
          >
            {rule}
          </li>
        ))}
      </ul>
      {/* The lit rule is colour only, so a screen reader hears which rule loads. */}
      <p className={styles.spoken} aria-live="polite">
        {`${chosen.name} ${drawing.loads} ${chosen.rule}.`}
      </p>
    </div>
  );
}
