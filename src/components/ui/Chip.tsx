import styles from "@/components/ui/Chip.module.css";

type ChipProps = { text: string };

export function Chip({ text }: ChipProps) {
  return (
    <span className={styles.chip}>
      <span className={styles.dot} aria-hidden="true" />
      {text}
    </span>
  );
}
