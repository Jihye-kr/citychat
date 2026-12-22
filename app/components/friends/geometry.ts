import { SHAPES, type FriendId, type Mood } from "./shapes";

type Point = readonly [number, number];
type Command = readonly [letter: string, points: readonly Point[]];

/** 그림판 안에서 친구 하나가 서 있는 자리. 단위는 그림판의 viewBox와 같다. */
export interface Placement {
  id: FriendId;
  /** 머리 가운데의 x */
  x: number;
  /** 머리 꼭대기의 y */
  y: number;
  scale: number;
  mood: Mood;
  /** 몸이 그림판 왼쪽 끝과 오른쪽 끝에 닿는 높이 */
  shoulders: readonly [left: number, right: number];
  flipped?: boolean;
  /** 얼굴만 더 크게 그리는 배율 */
  faceScale?: number;
  color?: string;
}

/** 몸이 그림판 밖까지 이어져 가장자리에 틈이 보이지 않게 하는 여유 */
const BLEED = 10;

const toUnit = (x: number, y: number): Point => {
  const length = Math.hypot(x, y);
  return [x / length, y / length];
};

/** 머리 윤곽에 어깨와 몸을 이어 닫힌 도형을 만든다. */
export function getOutline(
  placement: Placement,
  width: number,
  height: number
): Command[] {
  const { neck, head } = SHAPES[placement.id];
  const { scale, shoulders } = placement;
  const side = placement.flipped ? -1 : 1;
  const toX = (x: number) => placement.x + side * x * scale;
  const toY = (y: number) => placement.y + y * scale;

  const numbers = (head.match(/-?[\d.]+/g) ?? []).map(Number);
  const headCommands: Command[] = (head.match(/[A-Z][^A-Z]*/g) ?? []).map(
    (part) => {
      const values = (part.match(/-?[\d.]+/g) ?? []).map(Number);
      const points: Point[] = [];
      for (let i = 0; i < values.length; i += 2) {
        points.push([toX(values[i]), toY(values[i + 1])]);
      }
      return [part[0], points];
    }
  );

  // 목에서 꺾여 보이지 않도록, 머리 윤곽이 끝나는 방향 그대로 어깨를 잇는다.
  const [startX, startY] = toUnit(-neck - numbers[0], 100 - numbers[1]);
  const [endX, endY] = toUnit(
    neck - (numbers.at(-4) ?? 0),
    100 - (numbers.at(-3) ?? 0)
  );
  const left: Point = [-BLEED, shoulders[0]];
  const right: Point = [width + BLEED, shoulders[1]];
  const [near, far] = side > 0 ? [right, left] : [left, right];
  const neckY = toY(100);
  const nearNeck: Point = [toX(neck), neckY];
  const farNeck: Point = [toX(-neck), neckY];
  const reach = (from: Point, to: Point) =>
    Math.hypot(to[0] - from[0], to[1] - from[1]) * 0.36;
  const nearReach = reach(nearNeck, near);
  const farReach = reach(farNeck, far);
  const pull = (point: Point, from: Point): Point => [
    point[0] - (point[0] - from[0]) * 0.36,
    point[1] - (point[1] - from[1]) * 0.36,
  ];
  const bottom = height + BLEED * 4;

  return [
    ["M", [farNeck]],
    ...headCommands,
    [
      "C",
      [
        [nearNeck[0] + side * endX * nearReach, neckY + endY * nearReach],
        pull(near, nearNeck),
        near,
      ],
    ],
    ["L", [[near[0], bottom]]],
    ["L", [[far[0], bottom]]],
    ["L", [far]],
    [
      "C",
      [
        pull(far, farNeck),
        [farNeck[0] + side * startX * farReach, neckY + startY * farReach],
        farNeck,
      ],
    ],
  ];
}

/** 윤곽을 path의 d로 바꾼다. move로 점마다 밀려난 거리를 더할 수 있다. */
export function toPath(
  outline: readonly Command[],
  move: (x: number, y: number) => Point = () => [0, 0]
): string {
  const parts = outline.map(([letter, points]) => {
    const moved = points.map(([x, y]) => {
      const [dx, dy] = move(x, y);
      return `${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`;
    });
    return letter + moved.join(" ");
  });
  return `${parts.join("")}z`;
}

/** 얼굴 가운데의 자리와 기울기, 배율 */
export function getFace(placement: Placement) {
  const [x, y, tilt] = SHAPES[placement.id].face;
  const side = placement.flipped ? -1 : 1;
  return {
    x: placement.x + side * x * placement.scale,
    y: placement.y + y * placement.scale,
    tilt: tilt * side,
    scale: placement.scale * (placement.faceScale ?? 1),
  };
}
