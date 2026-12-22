import type { ReactNode } from "react";
import styles from "./Chip.module.css";

/** 하나를 골라 거르는 둥근 버튼 */
export default function Chip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={styles.chip}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
