import type { ReactNode } from "react";
import { Tag } from "@/components/ui/Tag";
import {
  careerBlocks,
  experienceIntro,
  logisticsJob,
  logisticsYears,
} from "@/content/experience";
import { pages } from "@/content/site";
import { pageMeta } from "@/lib/pageMeta";
import { CareerTimeline } from "@/pages/experience/CareerTimeline";
import { YearView } from "@/pages/experience/YearView";
import type { Job } from "@/types/content";
import styles from "@/pages/experience/ExperiencePage.module.css";

export const meta = () => pageMeta(pages.experience);

type JobSectionProps = { job: Job; children?: ReactNode };

// One employer, from .ex-job in experience.html: the facts stay on screen while the story
// scrolls past. Anything particular to the employer, such as the Logistics UK years, goes
// between the story and the list.
function JobSection({ job, children }: JobSectionProps) {
  const headingId = `${job.anchor}-heading`;

  return (
    <section id={job.anchor} className={styles.job} aria-labelledby={headingId}>
      <aside className={styles.facts}>
        <p className={styles.kicker}>{job.kicker}</p>
        <h2 id={headingId}>{job.name}</h2>
        <dl>
          {job.facts.map((fact) => (
            <div key={fact.term}>
              <dt>{fact.term}</dt>
              <dd>{fact.detail}</dd>
            </div>
          ))}
        </dl>
        <div className={styles.tags}>
          {job.technology.map((name) => (
            <Tag key={name} name={name} />
          ))}
        </div>
      </aside>
      <div className={styles.story}>
        <p className={styles.lead}>{job.lead}</p>
        {job.story.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {children}
        {job.list && (
          <>
            <h3>{job.list.heading}</h3>
            <ul className={styles.list}>
              {job.list.items.map((item) => (
                <li key={item.lead}>
                  <strong>{item.lead}</strong>
                  {item.text}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}

// The places T14 builds, newest first, as in experience.html.
const laterParts = careerBlocks
  .filter((block) => block.anchor !== logisticsJob.anchor)
  .reverse();

export default function ExperiencePage() {
  return (
    <main className="wrap">
      <header className={styles.head}>
        <h1>Experience</h1>
        <p>{experienceIntro}</p>
      </header>

      <CareerTimeline blocks={careerBlocks} />

      <JobSection job={logisticsJob}>
        <h3>Projects, year by year</h3>
        <YearView years={logisticsYears} />
      </JobSection>

      {/* The career timeline links to these sections. T14 builds them. */}
      {laterParts.map((block) => (
        <section key={block.anchor} id={block.anchor}>
          <h2>{block.place}</h2>
          <p>{`[PLACEHOLDER: ${block.place} section, T14]`}</p>
        </section>
      ))}
    </main>
  );
}
