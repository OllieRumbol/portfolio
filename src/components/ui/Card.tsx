import type { ComponentProps } from "react";
import styles from "@/components/ui/Card.module.css";

// Any attribute of the article, for example event handlers. The class name is the page's
// grid column span, for example a class that spans 4 of 12 columns.
type CardProps = ComponentProps<"article">;

export function Card({ className = "", ...rest }: CardProps) {
  return <article className={`${styles.card} ${className}`.trim()} {...rest} />;
}
