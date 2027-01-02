import { useState } from "react";
import { BullseyeTarget } from "@/components/drawings/BullseyeTarget";
import { usePlayOnView } from "@/hooks/usePlayOnView";
import styles from "@/pages/home/Bullseye.module.css";

type BullseyeProps = { name: string };

// The first names, and the surname in three parts around its first "o", which is the
// target. A surname with no "o" gets no target.
function splitAtTarget(name: string) {
  const surnameStart = name.lastIndexOf(" ") + 1;
  const first = name.slice(0, surnameStart);
  const surname = name.slice(surnameStart);
  const target = surname.indexOf("o");
  if (target === -1) return { first, before: surname, letter: "", after: "" };

  return {
    first,
    before: surname.slice(0, target),
    letter: surname.slice(target, target + 1),
    after: surname.slice(target + 1),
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
  const { first, before, letter, after } = splitAtTarget(name);

  return (
    <h1 ref={ref} className={styles.name}>
      <span className={styles.spoken}>{name}</span>
      {/* The h1 is as wide as the page, so only the letters shoot again. */}
      <span
        aria-hidden="true"
        onMouseEnter={() => setShot((count) => count + 1)}
      >
        {first}
        {/* On a phone the surname has a line of its own. */}
        <span className={styles.surname}>
          {before}
          {letter && (
            <span className={styles.letter}>
              {letter}
              <BullseyeTarget
                className={styles.target}
                arrowClassName={styles.arrow}
                state={state}
                shot={shot}
              />
            </span>
          )}
          {after}
        </span>
      </span>
    </h1>
  );
}
