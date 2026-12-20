import styles from "./ClubWordmark.module.css";

export function ClubWordmark({ university = "Nusa Putra University", masthead = false }: { university?: string; masthead?: boolean }) {
  return (
    <span className={masthead ? `${styles.wordmark} ${styles.masthead}` : styles.wordmark}>
      <span className={styles.crest} role="img" aria-label="AWS" />
      <span className={styles.name}>
        Student Builder Club
        <span>{university}</span>
      </span>
    </span>
  );
}
