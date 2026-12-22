import type { ReactNode } from "react";
import { getAreaById } from "@/config/areas";
import { AREA_VIEWS, OVERVIEW } from "../mapData";
import styles from "./AreaMap.module.css";

/** 세 동네가 모두 보이는 지도에서 동네 이름을 쓰는 자리 */
const NAME_POINTS: Record<string, readonly [number, number]> = {
  "gangnam-station": [327, 379],
  "myeongdong-euljiro": [220, 175],
  yeouido: [74, 305],
};

/**
 * 동네의 모양을 색 선으로 보여주는 지도. 바깥 지도 서비스를 부르지 않고 직접 그린다.
 * areaId를 주면 그 동네를 크게 보여주고, 아니면 세 동네를 모두 보여준다.
 */
export default function AreaMap({
  areaId,
  children,
}: {
  areaId?: string;
  /** 지도 위에 겹쳐 그릴 것 */
  children?: ReactNode;
}) {
  const view = areaId ? AREA_VIEWS[areaId] : OVERVIEW;
  const { width, height, water, roads, areas, stations } = view;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={styles.map}
      role="group"
      aria-label={
        areaId ? `${getAreaById(areaId)?.name} 지도` : "톡방이 있는 동네 지도"
      }
    >
      <path className={styles.water} d={water} />
      {roads.map((road) => (
        <path
          key={road.width}
          className={styles.road}
          d={road.d}
          strokeWidth={road.width}
        />
      ))}
      {!areaId && (
        <text x="246" y="275" className={styles.river} aria-hidden="true">
          한강
        </text>
      )}
      {areas.map(({ id, d }) =>
        areaId ? (
          <path
            key={id}
            data-tone={id}
            className={`${styles.area} ${styles.close}`}
            d={d}
          />
        ) : (
          <a key={id} href={`/map/${id}`} data-tone={id}>
            <path className={styles.area} d={d} />
            <text
              x={NAME_POINTS[id][0]}
              y={NAME_POINTS[id][1]}
              className={styles.name}
            >
              {getAreaById(id)?.name}
            </text>
          </a>
        )
      )}
      {stations.map(({ name, x, y }) => (
        <g key={name}>
          <circle className={styles.station} cx={x} cy={y} r="5" />
          <text x={x} y={y - 12} className={styles.stationName}>
            {name}
          </text>
        </g>
      ))}
      {children}
    </svg>
  );
}
