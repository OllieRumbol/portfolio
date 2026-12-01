import type { Stat as StatContent } from "@/types/content";
import styles from "@/components/ui/Stat.module.css";

type StatProps = { stat: StatContent };

export function Stat({ stat }: StatProps) {
  return (
    <div className={styles.stat}>
      <strong className={styles.value}>{stat.value}</strong>
      <span className={styles.label}>{stat.label}</span>
    </div>
  );
}
