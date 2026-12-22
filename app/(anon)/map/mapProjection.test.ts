import { expect, it } from "vitest";
import { AREAS } from "@/config/areas";
import { AREA_VIEWS, OVERVIEW, type MapView } from "./mapData";
import { toMapPoint } from "./mapProjection";

/** "M1 2L3 4..."에서 도형을 감싸는 네모를 구한다. */
function getBox(view: MapView, areaId: string) {
  const d = view.areas.find(({ id }) => id === areaId)?.d ?? "";
  const points = d
    .split(/[MLz]/)
    .filter(Boolean)
    .map((point) => point.split(" ").map(Number));
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  return {
    left: Math.min(...xs),
    right: Math.max(...xs),
    top: Math.min(...ys),
    bottom: Math.max(...ys),
  };
}

// config/areas.ts의 경계를 고치면 지도 도형도 다시 만들어야 한다. 어긋나면 실패한다.
it.each(AREAS.map((area) => [area.name, area] as const))(
  "%s 경계가 지도에 그린 선 안쪽에 들어간다",
  (_, area) => {
    for (const view of [OVERVIEW, AREA_VIEWS[area.id]]) {
      const box = getBox(view, area.id);
      const margin = 0.2 * view.scale;
      const points = area.boundary.map(([longitude, latitude]) =>
        toMapPoint({ longitude, latitude }, view)
      );
      const left = Math.min(...points.map(({ x }) => x));
      const right = Math.max(...points.map(({ x }) => x));
      const top = Math.min(...points.map(({ y }) => y));
      const bottom = Math.max(...points.map(({ y }) => y));

      expect(Math.abs(left - margin - box.left)).toBeLessThan(2);
      expect(Math.abs(right + margin - box.right)).toBeLessThan(2);
      expect(Math.abs(top - margin - box.top)).toBeLessThan(2);
      expect(Math.abs(bottom + margin - box.bottom)).toBeLessThan(2);
    }
  }
);
