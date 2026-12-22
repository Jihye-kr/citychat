import styles from "./Spinner.module.css";

export default function Spinner({ label }: { label: string }) {
  return (
    <p role="status" className={styles.spinner}>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="9" stroke="var(--line)" />
        <path d="M12 3a9 9 0 0 1 9 9" stroke="var(--accent)" />
      </svg>
      {label}
    </p>
  );
}
