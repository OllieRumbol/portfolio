import type { ReactNode } from "react";
import { Tag } from "@/components/ui/Tag";
import { degree, school } from "@/content/education";
import {
  axaJob,
  careerBlocks,
  experienceIntro,
  logisticsJob,
  logisticsYears,
  pageSuiteJob,
  pageSuiteRoles,
} from "@/content/experience";
import { pages } from "@/content/site";
import { placeLinks, skills, skillsIntro, skillsKey } from "@/content/skills";
import { useScrollToAddressedSection } from "@/hooks/useScrollToAddressedSection";
import { pageMeta } from "@/lib/pageMeta";
import { CareerTimeline } from "@/pages/experience/CareerTimeline";
import { GradeChart } from "@/pages/experience/GradeChart";
import { RoleSteps } from "@/pages/experience/RoleSteps";
import { SkillMap } from "@/pages/experience/SkillMap";
import { YearView } from "@/pages/experience/YearView";
import type { Degree, Job, School } from "@/types/content";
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
        {job.quote && (
          <figure className={styles.quote}>
            <blockquote>
              <p>{`“${job.quote.text}”`}</p>
            </blockquote>
            <figcaption>{`${job.quote.name}, ${job.quote.role} at ${job.quote.company}`}</figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}

type EducationProps = { degree: Degree; school: School };

// The degree first, with its grade for each year, then the school (spec section 6.1.9,
// item 2). The modules are collapsed, from .ex-edu in experience.html.
function Education({ degree, school }: EducationProps) {
  return (
    <div className={styles.education}>
      <article className={styles.card}>
        <h3>{degree.title}</h3>
        <p className={styles.sub}>{degree.about}</p>
        <GradeChart grades={degree.grades} />
        {degree.grades.map((grade) => (
          <details key={grade.year}>
            <summary>{`${grade.year} modules, ${grade.mark}%`}</summary>
            <ul>
              {grade.modules.map((module) => (
                <li key={module}>{module}</li>
              ))}
            </ul>
          </details>
        ))}
      </article>
      <article className={styles.card}>
        <h3>{school.name}</h3>
        <p className={styles.sub}>{school.about}</p>
        <ul className={styles.school}>
          {school.results.map((result) => (
            <li key={result.lead}>
              <b>{result.lead}</b>
              {result.text}
            </li>
          ))}
        </ul>
      </article>
    </div>
  );
}

export default function ExperiencePage() {
  useScrollToAddressedSection();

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

      <JobSection job={pageSuiteJob}>
        <RoleSteps roles={pageSuiteRoles} />
      </JobSection>

      <JobSection job={axaJob} />

      <section
        id="skills"
        className={styles.band}
        aria-labelledby="skills-heading"
      >
        <h2 id="skills-heading">Skills</h2>
        <p>{skillsIntro}</p>
        <SkillMap skills={skills} places={placeLinks} keyText={skillsKey} />
      </section>

      <section
        id="education"
        className={styles.band}
        aria-labelledby="education-heading"
      >
        <h2 id="education-heading">Education</h2>
        <Education degree={degree} school={school} />
      </section>
    </main>
  );
}
