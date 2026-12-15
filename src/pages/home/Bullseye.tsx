import { useState } from "react";
import { BullseyeTarget } from "@/components/drawings/BullseyeTarget";
import { usePlayOnView } from "@/hooks/usePlayOnView";
import styles from "@/pages/home/Bullseye.module.css";

type BullseyeProps = { name: string };

// The name in three parts around the first "o" of the surname, which is the target. A
// surname with no "o" gets no target.
function splitAtTarget(name: string) {
  const surnameStart = name.lastIndexOf(" ") + 1;
  const target = name.indexOf("o", surnameStart);
  if (target === -1) return { before: name, letter: "", after: "" };

  return {
    before: name.slice(0, target),
    letter: name.slice(target, target + 1),
    after: name.slice(target + 1),
  };
}

// The home page title: the owner's name, with a target on the "o" of Bourne. An arrow
// lands in it when the page loads, and again when the reader hovers over the name (spec
// section 6.5, item 5).
//
// The drawn name is hidden from screen readers, and a hidden copy gives the heading its
// name. The target is positioned on its letter, and Chromium then reads the drawn name
// as "Oliver Bo urne".
export function Bullseye({ name }: BullseyeProps) {
  const { ref, state } = usePlayOnView<HTMLHeadingElement>();
  const [shot, setShot] = useState(0);
  const { before, letter, after } = splitAtTarget(name);

  return (
    <h1 ref={ref} className={styles.name}>
      <span className={styles.spoken}>{name}</span>
      {/* The h1 is as wide as the page, so only the letters shoot again. */}
      <span
        aria-hidden="true"
        onMouseEnter={() => setShot((count) => count + 1)}
      >
        {before}
        {letter && (
          <span className={styles.letter}>
            {letter}
            <BullseyeTarget
              className={styles.target}
              state={state}
              shot={shot}
            />
          </span>
        )}
        {after}
      </span>
    </h1>
  );
}
