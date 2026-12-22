import { ICONS, type IconName } from "./icons";
import styles from "./Icon.module.css";

export type { IconName };

/** 뜻은 옆의 글자나 버튼의 aria-label이 전하므로 화면 낭독기에서는 숨긴다. */
export default function Icon({
  name,
  size = 22,
}: {
  name: IconName;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      className={styles.icon}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
    >
      {ICONS[name]}
    </svg>
  );
}
