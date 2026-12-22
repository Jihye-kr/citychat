import type { Position } from "@/utils/area/judgePosition";
import type { MapView } from "../mapData";
import { toMapPoint } from "../mapProjection";
import styles from "./MyLocation.module.css";

const DOT_RADIUS = 8;

/** 지도 위의 내 위치. 옅은 동그라미는 오차 범위다. */
export default function MyLocation({
  position,
  view,
}: {
  position: Position;
  view: Pick<MapView, "center" | "width" | "height" | "scale">;
}) {
  const { x, y } = toMapPoint(position, view);
  // 오른쪽 끝에서는 이름표가 잘리지 않게 왼쪽에 붙인다.
  const side = x > view.width / 2 ? -1 : 1;

  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      <circle
        className={styles.range}
        r={Math.max((position.accuracy / 1000) * view.scale, DOT_RADIUS * 2)}
      />
      <circle className={styles.dot} r={DOT_RADIUS} />
      <g transform={`translate(${side * 30} -22)`}>
        <rect
          className={styles.label}
          x="-17"
          y="-15"
          width="34"
          height="28"
          rx="14"
        />
        <text y="4" className={styles.text}>
          나
        </text>
      </g>
    </g>
  );
}
