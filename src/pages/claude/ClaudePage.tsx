import { useId } from "react";
import { ClosingContact } from "@/components/site/ClosingContact";
import {
  claudeHead,
  pace,
  setupIntro,
  setupParts,
  workLoop,
} from "@/content/claude";
import { pages } from "@/content/site";
import { pageMeta } from "@/lib/pageMeta";
import { SetupPart } from "@/pages/claude/SetupPart";
import { WorkLoop } from "@/pages/claude/WorkLoop";
import styles from "@/pages/claude/ClaudePage.module.css";

export const meta = () => pageMeta(pages.claude);

// How the owner works with Claude, from claude.html (spec section 6.1.6). The top of the
// page, the title, the summary and the loop, is enough on its own. The setup parts below
// give each decision and its reason.
export default function ClaudePage() {
  const setupHeadingId = useId();

  return (
    <main className="wrap">
      <header className={styles.head}>
        <div>
          <h1>{claudeHead.heading}</h1>
          <p className={styles.summary}>{claudeHead.summary}</p>
        </div>
        <dl className={styles.facts}>
          {claudeHead.facts.map((fact) => (
            <div key={fact.term}>
              <dt>{fact.term}</dt>
              <dd>{fact.detail}</dd>
            </div>
          ))}
        </dl>
      </header>

      <WorkLoop loop={workLoop} />

      <section className={styles.band} aria-labelledby={setupHeadingId}>
        <h2 id={setupHeadingId}>{setupIntro.heading}</h2>
        <p>{setupIntro.text}</p>
        <div className={styles.parts}>
          {setupParts.map((part) => (
            <SetupPart key={part.title} part={part} />
          ))}
        </div>
      </section>

      <section className={styles.pace}>
        <p>{pace.text}</p>
        <small>{pace.note}</small>
      </section>

      <ClosingContact />
    </main>
  );
}
