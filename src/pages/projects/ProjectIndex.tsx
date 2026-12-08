import type { CaseStudy } from "@/types/content";
import styles from "@/pages/projects/ProjectIndex.module.css";

type ProjectIndexProps = { studies: CaseStudy[] };

type ProjectMarkProps = { drawing: CaseStudy["drawing"] };

// Each project's small mark, from .index in projects-v3.html: the three parts of a token,
// a capture on two squares, a target, and the OB mark of this site. The mark follows the
// project's drawing, so a project added with content only gets the plain mark.
function ProjectMark({ drawing }: ProjectMarkProps) {
  switch (drawing?.name) {
    case "jwt":
      return (
        <svg viewBox="0 0 36 36" aria-hidden="true">
          <rect
            className={styles.green}
            x="2"
            y="12"
            width="9"
            height="12"
            rx="2"
          />
          <rect
            className={styles.ink}
            x="13.5"
            y="12"
            width="9"
            height="12"
            rx="2"
            opacity="0.8"
          />
          <rect
            className={styles.muted}
            x="25"
            y="12"
            width="9"
            height="12"
            rx="2"
            opacity="0.6"
          />
        </svg>
      );
    case "draughts":
      return (
        <svg viewBox="0 0 36 36" aria-hidden="true">
          <rect
            className={styles.green}
            x="2"
            y="2"
            width="32"
            height="32"
            rx="6"
            opacity="0.25"
          />
          <rect className={styles.green} x="2" y="2" width="16" height="16" />
          <rect className={styles.green} x="18" y="18" width="16" height="16" />
          <circle className={styles.ink} cx="10" cy="26" r="5" />
          <circle
            className={styles.piece}
            cx="26"
            cy="10"
            r="5"
            strokeWidth="1.5"
          />
        </svg>
      );
    case "picktime":
      return (
        <svg viewBox="0 0 36 36" aria-hidden="true">
          <circle
            className={styles.ring}
            cx="18"
            cy="18"
            r="15"
            strokeWidth="2"
            opacity="0.4"
          />
          <circle
            className={styles.ring}
            cx="18"
            cy="18"
            r="9"
            strokeWidth="2"
            opacity="0.7"
          />
          <circle className={styles.green} cx="18" cy="18" r="3.5" />
        </svg>
      );
    case "portfolio":
      return (
        <svg viewBox="0 0 36 36" aria-hidden="true">
          <rect
            className={styles.green}
            x="2"
            y="2"
            width="32"
            height="32"
            rx="9"
          />
          <text
            className={styles.letters}
            x="18"
            y="19"
            textAnchor="middle"
            dominantBaseline="central"
          >
            OB
          </text>
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 36 36" aria-hidden="true">
          <rect
            className={styles.green}
            x="2"
            y="2"
            width="32"
            height="32"
            rx="9"
            opacity="0.25"
          />
        </svg>
      );
  }
}

// The featured projects on the page, one tile each, from .index in projects-v3.html. It
// lists the case studies in the content, so a new one needs no change here (spec section
// 6.1.5, item 5).
export function ProjectIndex({ studies }: ProjectIndexProps) {
  return (
    <nav className={styles.index} aria-label="Projects on this page">
      {studies.map((study) => (
        <a key={study.id} href={`#${study.id}`}>
          <ProjectMark drawing={study.drawing} />
          <div>
            <strong>{study.name}</strong>
            <span>{study.kicker}</span>
          </div>
        </a>
      ))}
    </nav>
  );
}
