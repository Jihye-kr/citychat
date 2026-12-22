import { describe, expect, it } from "vitest";
import { formatDistance, getNearestAreas, withSubject } from "./nearestAreas";

it("들어갈 수 있는 곳이 가까운 동네부터 나온다", () => {
  // 용산역
  const position = { latitude: 37.5299, longitude: 126.9648, accuracy: 20 };
  const nearest = getNearestAreas(position);
  expect(nearest[0].area.name).toBe("여의도");
  expect(nearest[0].meters).toBeGreaterThan(1000);
});

describe("formatDistance", () => {
  it("1km가 안 되면 100m 단위로 적는다", () => {
    expect(formatDistance(20)).toBe("100m");
    expect(formatDistance(340)).toBe("300m");
  });

  it("멀수록 짧게 적는다", () => {
    expect(formatDistance(980)).toBe("1.0km");
    expect(formatDistance(4230)).toBe("4.2km");
    expect(formatDistance(325_400)).toBe("325km");
  });
});

it("받침에 맞는 조사를 붙인다", () => {
  expect(withSubject("강남역")).toBe("강남역이");
  expect(withSubject("여의도")).toBe("여의도가");
});
