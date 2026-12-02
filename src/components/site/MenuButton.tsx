import type { Ref } from "react";
import styles from "@/components/site/MenuButton.module.css";

type MenuButtonProps = {
  ref: Ref<HTMLButtonElement>;
  open: boolean;
  controls: string;
  onClick: () => void;
};

// The button that opens the phone menu. Its three lines fold into a cross while the menu
// is open. It shows only at 640 px and below.
export function MenuButton({ ref, open, controls, onClick }: MenuButtonProps) {
  return (
    <button
      ref={ref}
      type="button"
      className={styles.button}
      aria-label="Menu"
      aria-expanded={open}
      aria-controls={controls}
      onClick={onClick}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <line className={styles.top} x1="4" y1="6" x2="20" y2="6" />
        <line className={styles.middle} x1="4" y1="12" x2="20" y2="12" />
        <line className={styles.bottom} x1="4" y1="18" x2="20" y2="18" />
      </svg>
    </button>
  );
}
