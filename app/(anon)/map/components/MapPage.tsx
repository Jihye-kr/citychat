import type { ReactNode } from "react";
import SubPage from "@/app/components/layout/SubPage";
import styles from "./MapPage.module.css";

/** 위에는 지도, 아래에는 하얀 종이에 쓴 설명이 놓인 화면 */
export default function MapPage({
  title,
  map,
  children,
}: {
  title: string;
  map: ReactNode;
  children: ReactNode;
}) {
  return (
    <SubPage title={title}>
      <div className={styles.map}>{map}</div>
      <div className={styles.sheet}>
        {children}
        <p className={styles.small}>
          지도 ©{" "}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noreferrer"
          >
            OpenStreetMap
          </a>
        </p>
      </div>
    </SubPage>
  );
}
