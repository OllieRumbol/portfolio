import { useId } from "react";
import { ExpressionTree } from "@/components/drawings/ExpressionTree";
import { VueModal } from "@/components/drawings/VueModal";
import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Tag";
import { usePlayOnHover } from "@/hooks/usePlayOnHover";
import type { EarlierProject } from "@/types/content";
import styles from "@/pages/projects/EarlierProjects.module.css";

type EarlierProjectsProps = {
  intro: string;
  projects: EarlierProject[];
};

const drawings = {
  tree: ExpressionTree,
  "vue-modal": VueModal,
};

// One smaller entry: its drawing, name, short description, technology and links (spec
// section 6.1.5, item 2). Its drawing plays as the home page's project cards do: when the
// reader points at the card, focuses the drawing or taps it.
function EarlierCard({ project }: { project: EarlierProject }) {
  const { state, cardProps } = usePlayOnHover();
  const drawing = project.drawing;
  const Drawing = drawing && drawings[drawing.name];

  return (
    <Card {...cardProps}>
      {drawing && Drawing && (
        <div
          className={styles.visual}
          role="img"
          aria-label={drawing.label}
          tabIndex={0}
        >
          <Drawing state={state} />
        </div>
      )}
      <h3 className={styles.name}>{project.name}</h3>
      <p>{project.text}</p>
      <div className={styles.tags}>
        {project.tags.map((tag) => (
          <Tag key={tag} name={tag} />
        ))}
      </div>
      {project.links.map((link) => (
        <a
          key={link.href}
          className={styles.link}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
        >
          {link.label}
        </a>
      ))}
    </Card>
  );
}

// The smaller entries under the case studies, from .earlier in projects-v3.html. It lists
// the projects in the content, so a new one needs no change here (spec section 6.1.5,
// item 5).
export function EarlierProjects({ intro, projects }: EarlierProjectsProps) {
  const headingId = useId();

  return (
    <section
      id="earlier"
      className={styles.earlier}
      aria-labelledby={headingId}
    >
      <h2 id={headingId}>Earlier projects</h2>
      <p className={styles.intro}>{intro}</p>
      <div className={styles.pair}>
        {projects.map((project) => (
          <EarlierCard key={project.name} project={project} />
        ))}
      </div>
    </section>
  );
}
