import type { Position } from "@/utils/area/judgePosition";
import type { MapView } from "./mapData";

/** 지도 도형을 만들 때 쓴 기준점 */
const ORIGIN = { latitude: 37.53, longitude: 126.98 };
const KM_PER_DEGREE = 111.32;

/** 위치가 지도 그림의 어디에 있는지 구한다. */
export function toMapPoint(
  { latitude, longitude }: Pick<Position, "latitude" | "longitude">,
  view: Pick<MapView, "center" | "width" | "height" | "scale">
): { x: number; y: number } {
  const east =
    (longitude - ORIGIN.longitude) *
    KM_PER_DEGREE *
    Math.cos((ORIGIN.latitude * Math.PI) / 180);
  const south = (ORIGIN.latitude - latitude) * KM_PER_DEGREE;

  return {
    x: (east - view.center[0]) * view.scale + view.width / 2,
    y: (south - view.center[1]) * view.scale + view.height / 2,
  };
}
