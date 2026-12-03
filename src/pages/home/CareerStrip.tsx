import type { CSSProperties } from "react";
import { Link as RouterLink } from "react-router";
import { Section } from "@/components/ui/Section";
import { useToday } from "@/hooks/useToday";
import {
  blockDates,
  blockMonths,
  monthName,
  monthsBetween,
} from "@/lib/months";
import type { CareerBlock, Role } from "@/types/content";
import styles from "@/pages/home/CareerStrip.module.css";

type CareerStripProps = {
  blocks: CareerBlock[];
  // PageSuite stays one block, drawn as steps, one for each role (spec section 6.1.3a).
  pageSuiteRoles: Role[];
};

const countWords = ["No", "One", "Two", "Three", "Four", "Five", "Six"];

function countWord(count: number) {
  return countWords[count] ?? String(count);
}

// A custom property for a block's size, which CSSProperties does not list.
function sized(months: number) {
  return { "--months": months } as CSSProperties;
}

// The steps rise and darken with each role. Each is as wide as the time in that role.
function stepStyle(role: Role, index: number, count: number) {
  const share = count > 1 ? index / (count - 1) : 1;
  return {
    ...sized(monthsBetween(role.start, role.end)),
    "--rise": `${(index + 1) * 10}px`,
    "--tone": 0.4 + share * 0.6,
  } as CSSProperties;
}

function Steps({ roles }: { roles: Role[] }) {
  return (
    <span className={styles.steps} aria-hidden="true">
      {roles.map((role, index) => (
        <i key={role.title} style={stepStyle(role, index, roles.length)} />
      ))}
    </span>
  );
}

// The career on the home page: one block for each place, each as wide as the time it
// lasted. Each block links to its part of the Experience page (spec section 6.5, item 5).
export function CareerStrip({ blocks, pageSuiteRoles }: CareerStripProps) {
  const today = useToday();
  const first = blocks[0];

  return (
    <Section
      heading="Experience, drawn to scale"
      link={{ label: "Read my experience in full", href: "/experience/" }}
    >
      <ol className={styles.career}>
        {blocks.map((block) => {
          const hasSteps = block.place === "PageSuite";
          const dates = hasSteps
            ? `${countWord(pageSuiteRoles.length)} roles, ${blockDates(block)}`
            : blockDates(block);

          return (
            <li key={block.anchor} style={sized(blockMonths(block, today))}>
              <RouterLink
                className={`${styles.block} ${styles[block.kind]}`}
                to={`/experience/#${block.anchor}`}
              >
                <strong>{block.title}</strong>
                <span>{block.place}</span>
                {hasSteps && <Steps roles={pageSuiteRoles} />}
                <small>{dates}</small>
              </RouterLink>
            </li>
          );
        })}
      </ol>
      {first && (
        <div className={styles.scale} aria-hidden="true">
          <span>{monthName(first.start)}</span>
          <span>Today</span>
        </div>
      )}
    </Section>
  );
}
