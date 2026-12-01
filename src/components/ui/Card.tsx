import type { ReactNode } from "react";
import styles from "@/components/ui/Card.module.css";

type CardProps = {
  children: ReactNode;
  // The page's grid column span, for example a class that spans 4 of 12 columns.
  className?: string;
};

export function Card({ children, className = "" }: CardProps) {
  return (
    <article className={`${styles.card} ${className}`.trim()}>
      {children}
    </article>
  );
}
