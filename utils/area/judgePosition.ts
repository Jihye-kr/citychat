import {
  AREAS,
  ENTRY_MARGIN_METERS,
  MAX_ACCURACY_METERS,
  type Area,
  type LngLat,
} from "@/config/areas";

export interface Position {
  latitude: number;
  longitude: number;
  /** 오차 반경(m) */
  accuracy: number;
}

export type PositionJudgement =
  | { status: "inside"; areas: Area[] }
  | { status: "outside" }
  | { status: "inaccurate" };

const METERS_PER_DEGREE = 111_320;

/** 위치에서 구역까지의 거리(m). 구역 안이면 0이다. */
export function distanceToArea(
  position: Pick<Position, "latitude" | "longitude">,
  boundary: readonly LngLat[]
): number {
  // 구역이 수 km 크기라 위치를 원점으로 둔 평면 좌표로 계산해도 충분하다.
  const lngScale =
    METERS_PER_DEGREE * Math.cos((position.latitude * Math.PI) / 180);
  const points = boundary.map(([lng, lat]) => ({
    x: (lng - position.longitude) * lngScale,
    y: (lat - position.latitude) * METERS_PER_DEGREE,
  }));

  let isInside = false;
  let nearest = Infinity;

  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];

    if (a.y > 0 !== b.y > 0) {
      const crossingX = a.x - (a.y * (b.x - a.x)) / (b.y - a.y);
      if (crossingX > 0) isInside = !isInside;
    }

    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const lengthSquared = dx * dx + dy * dy;
    const ratio =
      lengthSquared === 0
        ? 0
        : Math.min(1, Math.max(0, -(a.x * dx + a.y * dy) / lengthSquared));
    nearest = Math.min(nearest, Math.hypot(a.x + ratio * dx, a.y + ratio * dy));
  });

  return isInside ? 0 : nearest;
}

/** 입장할 수 있는 구역을 가까운 순서로 고른다. 브라우저 안에서만 쓴다. */
export function judgePosition(
  position: Position,
  areas: readonly Area[] = AREAS
): PositionJudgement {
  if (!(position.accuracy <= MAX_ACCURACY_METERS)) {
    return { status: "inaccurate" };
  }

  const matched = areas
    .map((area) => ({
      area,
      distance: distanceToArea(position, area.boundary),
    }))
    .filter(({ distance }) => distance <= ENTRY_MARGIN_METERS)
    .sort((a, b) => a.distance - b.distance)
    .map(({ area }) => area);

  return matched.length > 0
    ? { status: "inside", areas: matched }
    : { status: "outside" };
}
