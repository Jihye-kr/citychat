import type { ReactNode } from "react";
import Lines from "./Lines";
import styles from "./Hero.module.css";

/** 화면 맨 위의 큰 제목과 짧은 설명 */
export default function Hero({
  title,
  children,
  actions,
}: {
  title: string;
  /** 제목 아래의 설명 */
  children?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className={styles.hero}>
      <h1>{title}</h1>
      {children && (
        <p className={styles.lead}>
          {typeof children === "string" ? <Lines>{children}</Lines> : children}
        </p>
      )}
      {actions && <div className={styles.actions}>{actions}</div>}
    </div>
  );
}
