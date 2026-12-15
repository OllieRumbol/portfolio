import styles from "@/components/ui/Tag.module.css";

type TagProps = { name: string };

export function Tag({ name }: TagProps) {
  return <span className={styles.tag}>{name}</span>;
}
