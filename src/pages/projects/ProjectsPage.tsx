import { ClosingContact } from "@/components/site/ClosingContact";
import {
  caseStudies,
  earlierIntro,
  earlierProjects,
  projectsIntro,
} from "@/content/projects";
import { pages } from "@/content/site";
import { pageMeta } from "@/lib/pageMeta";
import { CaseStudy } from "@/pages/projects/CaseStudy";
import { EarlierProjects } from "@/pages/projects/EarlierProjects";
import { ProjectIndex } from "@/pages/projects/ProjectIndex";
import styles from "@/pages/projects/ProjectsPage.module.css";

export const meta = () => pageMeta(pages.projects);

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

      <EarlierProjects intro={earlierIntro} projects={earlierProjects} />

      <ClosingContact />
    </main>
  );
}
