import Image from "next/image";
import styles from "./AreaArt.module.css";

/** 구역 그림. 부모의 크기를 채우고 아래쪽을 기준으로 잘린다. */
export default function AreaArt({ areaId }: { areaId: string }) {
  return (
    <Image
      src={`/art/${areaId}.svg`}
      alt=""
      fill
      unoptimized
      className={styles.art}
    />
  );
}
