import { caseStudies, projectsIntro } from "@/content/projects";
import { pages } from "@/content/site";
import { pageMeta } from "@/lib/pageMeta";
import { CaseStudy } from "@/pages/projects/CaseStudy";
import { ProjectIndex } from "@/pages/projects/ProjectIndex";
import styles from "@/pages/projects/ProjectsPage.module.css";

export const meta = () => pageMeta(pages.projects);

// The sections that T16 builds. The Experience page's skill map links to them, so they
// stay until then (owner, 2026-12-07).
const laterSections = [
  { id: "picktime", name: "Picktime Automation" },
  { id: "portfolio", name: "Portfolio" },
  { id: "earlier", name: "Earlier projects" },
];

export default function ProjectsPage() {
  return (
    <main className="wrap">
      <header className={styles.head}>
        <h1>Projects</h1>
        <p>{projectsIntro}</p>
        <ProjectIndex studies={caseStudies} />
      </header>

      {caseStudies.map((study) => (
        <CaseStudy key={study.id} study={study} />
      ))}

      {laterSections.map((section) => (
        <section key={section.id} id={section.id} className={styles.later}>
          <h2>{section.name}</h2>
          <p>{`[PLACEHOLDER: ${section.name}, T16]`}</p>
        </section>
      ))}
    </main>
  );
}
