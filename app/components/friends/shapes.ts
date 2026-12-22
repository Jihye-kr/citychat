// 덩어리 친구들의 생김새. 좌표는 목 가운데 위쪽이 원점이고, 목은 y=100에 있다.

export type FriendId =
  | "gangnam-station"
  | "myeongdong-euljiro"
  | "yeouido"
  | "trial"
  | "cloud";

export type Mood =
  | "dot"
  | "smile"
  | "happy"
  | "sleep"
  | "wow"
  | "wink"
  | "laugh"
  | "hmm"
  | "sad"
  | "side";

interface Shape {
  /** 목의 절반 너비 */
  neck: number;
  /** 얼굴 가운데의 [x, y, 기울기] */
  face: readonly [number, number, number];
  /** 왼쪽 목에서 머리를 돌아 오른쪽 목까지의 윤곽 */
  head: string;
}

export const INK = "#13171a";

export const FRIEND_COLORS: Record<FriendId, string> = {
  "gangnam-station": "#0a68f0",
  "myeongdong-euljiro": "#ffd817",
  yeouido: "#ff0a84",
  trial: INK,
  cloud: "#ff5a00",
};

/** 검은 몸에서는 눈과 입이 보이지 않아 하늘색으로 그린다. */
export const getFaceColor = (bodyColor: string) =>
  bodyColor === INK ? "#5cd3ff" : INK;

export const SHAPES: Record<FriendId, Shape> = {
  "gangnam-station": {
    neck: 72,
    face: [26, 46, 0],
    head: "C -72 84 -70 70 -68 54 C -66 36 -58 30 -44 30 L -26 30 C -17 30 -14 27 -14 20 C -14 6 -6 0 8 0 L 46 0 C 64 0 72 8 72 26 L 72 100",
  },
  "myeongdong-euljiro": {
    neck: 70,
    face: [10, 56, 0],
    head: "C -70 90 -88 82 -88 56 C -88 32 -62 20 -30 18 L -30 10 C -30 2 -26 0 -18 0 L 18 0 C 26 0 30 2 30 10 L 30 18 C 62 20 88 32 88 56 C 88 82 70 90 70 100",
  },
  yeouido: {
    neck: 72,
    face: [22, 62, 8],
    head: "C -66 60 -48 22 -18 20 C -2 19 4 28 14 26 C 24 24 24 0 50 0 C 78 0 88 30 72 50 C 66 60 70 82 72 100",
  },
  trial: {
    neck: 72,
    face: [22, 56, -6],
    head: "C -70 84 -72 62 -84 42 C -96 20 -78 6 -60 18 C -50 25 -44 20 -32 12 C -14 0 4 -2 20 2 C 56 10 72 46 72 100",
  },
  cloud: {
    neck: 72,
    face: [6, 58, 0],
    head: "C -84 84 -84 54 -60 48 C -62 22 -38 8 -20 16 C -10 -4 26 -6 34 18 C 56 12 74 32 64 52 C 82 60 84 84 72 100",
  },
};

/** 눈이나 입 하나. solid면 채우고, 아니면 선으로 그린다. */
export interface FacePart {
  d: string;
  solid?: boolean;
}

const ellipse = (cx: number, cy: number, rx: number, ry: number): string =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
const eye = (x: number, y = 0): FacePart => ({
  d: ellipse(x, y, 3.6, 4.4),
  solid: true,
});
const line = (d: string): FacePart => ({ d });
const SMILE = line("M-5 12q5 6 10 0");

/** 표정마다 [왼쪽 눈, 오른쪽 눈, 입]. 따로 움직이도록 나눠 둔다. */
export const MOODS: Record<Mood, readonly [FacePart, FacePart, FacePart]> = {
  dot: [eye(-12), eye(12), line("")],
  smile: [eye(-13), eye(13), SMILE],
  happy: [
    line("M-19 2q6-8 12 0"),
    line("M7 2q6-8 12 0"),
    line("M-7 11h14q-1 9-7 9t-7-9z"),
  ],
  sleep: [
    line("M-19-1q6 7 12 0"),
    line("M7-1q6 7 12 0"),
    line(ellipse(0, 13, 3.5, 3.5)),
  ],
  wow: [eye(-13, -2), eye(13, -2), { d: ellipse(0, 14, 5, 6.5), solid: true }],
  wink: [eye(-13), line("M7 1q6-6 12 0"), SMILE],
  laugh: [
    line("M-19-6l10 6-10 6"),
    line("M19-6l-10 6 10 6"),
    { d: "M-6 12h12q-1 8-6 8t-6-8z", solid: true },
  ],
  hmm: [
    eye(-12),
    // 눈썹과 함께 선으로 그리므로, 선 굵기만큼 작은 눈을 그린다.
    line(`${ellipse(12, 0, 1.6, 2.2)}M7-13q6-5 12 0`),
    line("M-5 14h9"),
  ],
  sad: [eye(-13), eye(13), line("M-5 16q5-6 10 0")],
  side: [eye(-5), eye(16), line("M3 13h8")],
};
