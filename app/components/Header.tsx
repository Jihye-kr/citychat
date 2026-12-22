"use client";

import NavLinks from "./NavLinks";
import Logo from "./ui/Logo";
import styles from "./Header.module.css";

/** 데스크톱 상단 메뉴. 휴대폰에서는 화면마다 TabPage와 SubPage가 대신한다. */
export default function Header() {
  return (
    <header className={styles.header}>
      <Logo />
      <nav aria-label="주 메뉴" className={styles.nav}>
        <NavLinks iconSize={18} />
      </nav>
    </header>
  );
}
