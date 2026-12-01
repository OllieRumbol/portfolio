import { useId, type ReactNode } from "react";
import { Link as RouterLink } from "react-router";
import type { Link } from "@/types/content";
import styles from "./Section.module.css";

type SectionProps = {
  heading: string;
  // A link beside the heading to the page that tells more, for example "Read my experience in full".
  link?: Link;
  id?: string;
  children: ReactNode;
};

export function Section({ heading, link, id, children }: SectionProps) {
  const headingId = useId();

  return (
    <section id={id} aria-labelledby={headingId} className={styles.section}>
      <div className={styles.head}>
        <h2 id={headingId}>{heading}</h2>
        {link && <RouterLink to={link.href}>{link.label}</RouterLink>}
      </div>
      {children}
    </section>
  );
}
