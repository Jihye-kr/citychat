import { describe, expect, it } from "vitest";
import { AREAS, ENTRY_MARGIN_METERS, TRIAL_ROOM, type Area } from "@/config/areas";
import { distanceToArea, judgePosition } from "./judgePosition";

const at = (latitude: number, longitude: number, accuracy = 20) => ({
  latitude,
  longitude,
  accuracy,
});

// 한 변이 약 1.1km인 정사각형. 위도 1도는 111,320m로 계산한다.
const square = (id: string, west: number): Area => ({
  id,
  name: id,
  description: "",
  roomId: 1,
  boundary: [
    [west, 37.5],
    [west + 0.01, 37.5],
    [west + 0.01, 37.51],
    [west, 37.51],
  ],
});

describe("distanceToArea", () => {
  const { boundary } = square("a", 127);

  it("안쪽은 0이다", () => {
    expect(distanceToArea(at(37.505, 127.005), boundary)).toBe(0);
  });

  it("바깥은 가장 가까운 변까지의 거리다", () => {
    expect(distanceToArea(at(37.511, 127.005), boundary)).toBeCloseTo(111.3, 0);
  });

  it("모서리 바깥은 모서리까지의 거리다", () => {
    const north = 111.32;
    const east = 111.32 * Math.cos((37.511 * Math.PI) / 180);
    expect(distanceToArea(at(37.511, 127.011), boundary)).toBeCloseTo(
      Math.hypot(north, east),
      0
    );
  });
});

describe("judgePosition", () => {
  const meters = (value: number) => value / 111_320;

  it("경계 밖 200m까지만 받아들인다", () => {
    const areas = [square("a", 127)];
    const near = at(37.51 + meters(ENTRY_MARGIN_METERS - 2), 127.005);
    const far = at(37.51 + meters(ENTRY_MARGIN_METERS + 2), 127.005);
    expect(judgePosition(near, areas).status).toBe("inside");
    expect(judgePosition(far, areas).status).toBe("outside");
  });

  it("오차가 500m를 넘거나 숫자가 아니면 판정하지 않는다", () => {
    const areas = [square("a", 127)];
    expect(judgePosition(at(37.505, 127.005, 500), areas).status).toBe("inside");
    expect(judgePosition(at(37.505, 127.005, 501), areas).status).toBe(
      "inaccurate"
    );
    expect(judgePosition(at(37.505, 127.005, NaN), areas).status).toBe(
      "inaccurate"
    );
  });

  it("두 구역에 걸치면 가까운 순서로 모두 돌려준다", () => {
    const areas = [square("a", 127), square("b", 127.011)];
    const judgement = judgePosition(at(37.505, 127.0109), areas);
    expect(judgement.status === "inside" && judgement.areas.map((a) => a.id)).toEqual(
      ["b", "a"]
    );
  });
});

describe("구역 설정", () => {
  it("id와 방 번호가 겹치지 않고 기존 도시 방 번호(1~5)를 쓰지 않는다", () => {
    expect(new Set(AREAS.map((a) => a.id)).size).toBe(AREAS.length);
    const roomIds = [...AREAS.map((a) => a.roomId), TRIAL_ROOM.roomId];
    expect(new Set(roomIds).size).toBe(roomIds.length);
    expect(roomIds.every((id) => id > 5)).toBe(true);
  });

  it.each([
    ["강남역", 37.4979, 127.0276, "gangnam-station"],
    ["논현역", 37.5111, 127.0214, "gangnam-station"],
    ["역삼역", 37.5006, 127.0364, "gangnam-station"],
    ["명동역", 37.561, 126.9864, "myeongdong-euljiro"],
    ["을지로3가역", 37.5663, 126.991, "myeongdong-euljiro"],
    ["남대문시장", 37.5592, 126.9776, "myeongdong-euljiro"],
    ["여의도역", 37.5216, 126.9243, "yeouido"],
    ["여의나루역", 37.5271, 126.9329, "yeouido"],
  ])("%s은 경계 안이다", (_name, latitude, longitude, areaId) => {
    const inside = AREAS.filter(
      (a) => distanceToArea({ latitude, longitude }, a.boundary) === 0
    );
    expect(inside.map((a) => a.id)).toEqual([areaId]);
  });

  it.each([
    ["선릉역", 37.5045, 127.049],
    ["압구정역", 37.527, 127.0284],
    ["DDP", 37.5665, 127.0092],
    ["영등포역", 37.5155, 126.9076],
    ["당산역", 37.5346, 126.9026],
  ])("%s은 여유 거리를 더해도 밖이다", (_name, latitude, longitude) => {
    expect(judgePosition(at(latitude, longitude)).status).toBe("outside");
  });
});
