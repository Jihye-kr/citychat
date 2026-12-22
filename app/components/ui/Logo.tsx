import Link from "next/link";
import styles from "./Logo.module.css";

/** 말풍선이면서 한쪽을 뜯어낸 입장권 모양 */
export default function Logo() {
  return (
    <Link href="/" className={styles.logo}>
      <svg aria-hidden="true" viewBox="0 0 64 64" className={styles.mark}>
        <path
          d="M6 8h52v13a7 7 0 0 0 0 14v13H28L14 60V48H6V35a7 7 0 0 0 0-14z"
          fill="var(--accent)"
        />
        <path
          d="M40 21.5a11 11 0 1 0 0 13"
          fill="none"
          stroke="var(--surface)"
          strokeWidth="7"
        />
      </svg>
      <span>citychat</span>
    </Link>
  );
}
