import { useId, type ReactNode } from "react";
import { Link as RouterLink } from "react-router";
import type { Link } from "@/types/content";
import styles from "@/components/ui/Section.module.css";

type SectionProps = {
  heading: string;
  // A link beside the heading to another page of the site, for example "Read my
  // experience in full". It is a router link, so it must be an internal address.
  link?: Link;
  id?: string;
  // For example the content width class from base.css.
  className?: string;
  children: ReactNode;
};

export function Section({
  heading,
  link,
  id,
  className = "",
  children,
}: SectionProps) {
  const headingId = useId();

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={`${styles.section} ${className}`.trim()}
    >
      <div className={styles.head}>
        <h2 id={headingId}>{heading}</h2>
        {link && <RouterLink to={link.href}>{link.label}</RouterLink>}
      </div>
      {children}
    </section>
  );
}
