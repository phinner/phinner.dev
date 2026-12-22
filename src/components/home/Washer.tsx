import styles from "./Washer.module.css";

/** RTeam repairs these. The drum is its own drawing, so only that small layer spins. */
export function Washer() {
  return (
    <div class={styles.washer}>
      <svg class={styles.body} viewBox="0 0 190 266" aria-hidden="true">
        <rect class={styles.casing} x="3" y="3" width="184" height="260" rx="16" />
        <path d="M3 46H187M22 25h34" />
        <circle cx="160" cy="25" r="9" />
        <circle cx="130" cy="25" r="4" />
        <circle cx="95" cy="128" r="66" />
        <circle class={styles.glass} cx="95" cy="128" r="51" />
      </svg>
      <svg class={styles.drum} viewBox="49 82 92 92" aria-hidden="true">
        <path d="M95 84v16M57 150l14-8M133 150l-14-8" />
        <path class={styles.laundry} d="M78 122c8-14 26-14 32 0s-6 22-16 18-22-6-16-18z" />
      </svg>
    </div>
  );
}
