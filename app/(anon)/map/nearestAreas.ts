import {
  AREAS,
  ENTRY_MARGIN_METERS,
  type Area,
} from "@/config/areas";
import { distanceToArea, type Position } from "@/utils/area/judgePosition";

/** 들어갈 수 있는 곳까지의 거리(m)를 가까운 동네부터 돌려준다. */
export function getNearestAreas(
  position: Position
): { area: Area; meters: number }[] {
  return AREAS.map((area) => ({
    area,
    meters: Math.max(
      0,
      distanceToArea(position, area.boundary) - ENTRY_MARGIN_METERS
    ),
  })).sort((a, b) => a.meters - b.meters);
}

/** 거리를 "300m", "4.2km", "325km"처럼 적는다. */
export function formatDistance(meters: number): string {
  if (meters < 950) return `${Math.max(1, Math.round(meters / 100)) * 100}m`;
  const km = meters / 1000;
  return `${km < 10 ? km.toFixed(1) : Math.round(km).toLocaleString()}km`;
}

/** 이름 뒤에 받침에 맞는 "이"나 "가"를 붙인다. */
export function withSubject(name: string): string {
  const hasFinalConsonant = (name.charCodeAt(name.length - 1) - 0xac00) % 28 > 0;
  return name + (hasFinalConsonant ? "이" : "가");
}
