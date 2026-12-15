import type { PlayState } from "@/hooks/usePlayOnView";
import styles from "@/components/drawings/VueModal.module.css";

type VueModalProps = {
  // "waiting" shows the old page alone. "playing" loads the script, then opens the modal
  // over the page. "finished" shows the modal open.
  state: PlayState;
};

// The Dynamic Vue Modal drawing, from .oldpage in projects-v3.html: an old page stays as
// it is, a script loads Vue onto it, and a login modal opens over it, as dynamic.js does.
export function VueModal({ state }: VueModalProps) {
  return (
    <div className={`mono ${styles.page}`} data-play={state} aria-hidden="true">
      <i className={styles.w60} />
      <i className={styles.w80} />
      <i />
      <i className={styles.w40} />
      <i className={styles.w80} />
      <i className={styles.w60} />
      <span className={styles.script}>vue.js loaded</span>
      <span className={styles.shade} />
      <div className={styles.modal}>
        <b>Log in</b>
        <i />
        <i />
        <em />
      </div>
    </div>
  );
}
