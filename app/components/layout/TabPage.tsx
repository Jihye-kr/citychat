import type { ReactNode } from "react";
import NavLinks from "../NavLinks";
import Logo from "../ui/Logo";
import styles from "./layout.module.css";

/** 아래쪽 메뉴에서 바로 갈 수 있는 화면 */
export default function TabPage({
  children,
  wide = false,
}: {
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={styles.page}>
      <header className={styles.logoBar}>
        <Logo />
      </header>
      <main className={`${styles.main} ${wide ? styles.wide : ""}`}>
        {children}
      </main>
      <nav aria-label="주 메뉴" className={styles.tabs}>
        <NavLinks iconSize={22} />
      </nav>
    </div>
  );
}
