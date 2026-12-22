"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import IconButton from "../ui/IconButton";
import styles from "./layout.module.css";

/** 뒤로 가기로 빠져나오는 화면 */
export default function SubPage({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const router = useRouter();

  // 주소로 바로 들어왔으면 돌아갈 화면이 없으므로 홈으로 보낸다.
  const goBack = () =>
    window.history.length > 1 ? router.back() : router.push("/");

  return (
    <div className={styles.page}>
      <header className={styles.titleBar}>
        <IconButton icon="back" label="뒤로" onClick={goBack} />
        <h1>{title}</h1>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
