import styles from "./ClubWordmark.module.css";

export function ClubWordmark({ university = "Nusa Putra University" }: { university?: string }) {
  return (
    <span className={styles.wordmark}>
      <span className={styles.crest} role="img" aria-label="AWS" />
      <span className={styles.name}>
        Student Builder Club
        <span>{university}</span>
      </span>
    </span>
  );
}
