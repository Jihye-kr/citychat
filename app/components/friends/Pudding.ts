import {
  getFace,
  getOutline,
  toPath,
  type Placement,
} from "./geometry";
import { MOODS, type FacePart, type Mood } from "./shapes";

type Point = [number, number];

// 몸을 5x6 그물로 감싸고, 그물이 흔들린 만큼 윤곽과 얼굴을 옮긴다. 맨 아랫줄은 바닥이라 움직이지 않는다.
const COLUMNS = 5;
const ROWS = 6;
const NODES = COLUMNS * ROWS;
const MOVING_NODES = NODES - COLUMNS;

/** 제자리로 당기는 힘, 옆 칸끼리 당기는 힘, 흔들림이 잦아드는 정도 */
const HOME_FORCE = 210;
const LINK_FORCE = 680;
const DAMPING = 7.4;
/** 이만큼 움직이면 누른 것이 아니라 잡아당긴 것으로 본다. */
const TAP_DISTANCE = 10;
/** 누른 모습이 보인 다음에 화면을 옮긴다(ms). */
const TAP_DELAY = 240;
/** 눈을 감았다 뜨는 동안의 눈 높이 */
const BLINK = [0.5, 0.12, 0.12, 0.55, 1];
const FACE_POINTS: readonly Point[] = [
  [-13, 0],
  [13, 0],
  [0, 13],
];

const puddings = new Set<Pudding>();
let frame = 0;
let previousTime = 0;

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 움직이는 친구가 있는 동안에만 매 프레임 계산한다. */
function wake() {
  if (frame) return;
  previousTime = performance.now();
  frame = requestAnimationFrame(tick);
}

function tick(time: number) {
  const elapsed = Math.min(0.034, (time - previousTime) / 1000);
  previousTime = time;
  const steps = Math.max(1, Math.ceil(elapsed * 300));
  let isMoving = false;
  puddings.forEach((pudding) => {
    if (pudding.advance(elapsed, steps)) isMoving = true;
  });
  frame = isMoving ? requestAnimationFrame(tick) : 0;
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** 그려진 친구 하나를 푸딩처럼 움직인다. group에는 몸, 두 눈, 입의 path가 차례로 있다. */
export class Pudding {
  private readonly outline;
  private readonly face;
  private readonly size: number;
  private readonly origin: Point;
  private readonly cell: Point;
  private readonly body: Element;
  private readonly parts: Element[];
  private readonly offsets = new Float64Array(NODES * 2);
  private readonly speeds = new Float64Array(NODES * 2);
  private readonly forces = new Float64Array(NODES * 2);
  private readonly gaze: Point = [0, 0];
  private readonly gazeSpeed: Point = [0, 0];
  private gazeTarget: Point = [0, 0];
  private pressedAt: Point | null = null;
  private pulled = 0;
  private eyeHeight = 1;
  private isResting = true;
  private reactTimer = 0;
  private readonly timers = new Set<number>();
  private readonly listeners = new AbortController();

  constructor(
    private readonly svg: SVGSVGElement,
    private readonly group: SVGGElement,
    private readonly placement: Placement,
    width: number,
    height: number,
    private readonly onTap?: () => void
  ) {
    const { x, y, scale } = placement;
    this.outline = getOutline(placement, width, height);
    this.face = getFace(placement);
    this.size = Math.max(scale, 0.45);
    this.origin = [x - 100 * scale, y - 6 * scale];
    // 작은 그림판에서는 보이는 높이 안에서 흔들리게 그물도 줄인다.
    const reach = Math.min(230 * scale, Math.max(150 * scale, height - y));
    this.cell = [(200 * scale) / (COLUMNS - 1), reach / (ROWS - 1)];
    [this.body, ...this.parts] = Array.from(group.children);

    puddings.add(this);
    this.listen();
    this.scheduleBlink();
  }

  destroy() {
    puddings.delete(this);
    this.listeners.abort();
    clearTimeout(this.reactTimer);
    this.timers.forEach((timer) => clearTimeout(timer));
  }

  /** 위에서 톡 건드린 것처럼 출렁인다. */
  hop(strength = 260, sideways = 0) {
    const { x, y, scale } = this.placement;
    this.poke(x, y + 20 * scale, strength * scale, sideways);
  }

  /** 잠깐 다른 표정을 지었다가 원래 얼굴로 돌아온다. */
  react(mood: Mood, duration = 1300) {
    clearTimeout(this.reactTimer);
    this.setMood(mood);
    this.reactTimer = window.setTimeout(() => {
      this.gazeTarget = [0, 0];
      wake();
      this.blink();
      this.setMood(this.placement.mood);
    }, duration);
  }

  /** 한 프레임만큼 움직이고, 아직 흔들리고 있는지 돌려준다. */
  advance(elapsed: number, steps: number): boolean {
    let energy = 0;
    for (let i = 0; i < steps; i++) energy = this.step(elapsed / steps);
    const isMoving = energy > 0.6 || this.pressedAt !== null;
    if (isMoving || !this.isResting) this.draw();
    this.isResting = !isMoving;
    return isMoving;
  }

  private later(run: () => void, delay: number) {
    const timer = window.setTimeout(() => {
      this.timers.delete(timer);
      run();
    }, delay);
    this.timers.add(timer);
  }

  private nodeAt(index: number): Point {
    const column = index % COLUMNS;
    const row = Math.floor(index / COLUMNS);
    return [
      this.origin[0] + column * this.cell[0],
      this.origin[1] + row * this.cell[1],
    ];
  }

  /** 이 자리가 지금 얼마나 밀려나 있는지 그물 사이를 부드럽게 이어 구한다. */
  private offsetAt = (x: number, y: number): Point => {
    const gridX = clamp((x - this.origin[0]) / this.cell[0], 0, COLUMNS - 1.001);
    const gridY = Math.max(0, (y - this.origin[1]) / this.cell[1]);
    if (gridY >= ROWS - 1) return [0, 0];

    const column = Math.floor(gridX);
    const row = Math.floor(gridY);
    const right = smooth(gridX - column);
    const down = smooth(gridY - row);
    const read = (axis: 0 | 1) => {
      const at = (c: number, r: number) =>
        this.offsets[((row + r) * COLUMNS + column + c) * 2 + axis];
      return (
        (at(0, 0) * (1 - right) + at(1, 0) * right) * (1 - down) +
        (at(0, 1) * (1 - right) + at(1, 1) * right) * down
      );
    };
    return [read(0), read(1)];
  };

  /** 누른 곳에서 가까운 그물일수록 세게 밀어낸다. */
  private poke(x: number, y: number, strength: number, dx = 0, dy = 1) {
    if (prefersReducedMotion()) return;
    const radius = 88 * this.size;
    for (let i = 0; i < MOVING_NODES; i++) {
      const [nodeX, nodeY] = this.nodeAt(i);
      const awayX = nodeX - x;
      const awayY = nodeY - y;
      const distance = Math.hypot(awayX, awayY) || 1;
      const push =
        Math.exp((-distance * distance) / (2 * radius * radius)) * strength;
      this.speeds[i * 2] += push * (dx + (awayX / distance) * 0.9);
      this.speeds[i * 2 + 1] += push * (dy + (awayY / distance) * 0.35);
    }
    wake();
  }

  /** 누르고 있는 동안 손가락 쪽으로 늘어난다. 많이 당겨도 정해진 만큼만 따라간다. */
  private stretch([x, y]: Point, dx: number, dy: number) {
    if (prefersReducedMotion()) return;
    const { scale } = this.placement;
    const radius = 100 * this.size;
    const length = Math.hypot(dx, dy);
    const limit = 78 * scale;
    const follow = length ? (limit * Math.tanh(length / limit)) / length : 0;
    for (let i = 0; i < MOVING_NODES; i++) {
      const [nodeX, nodeY] = this.nodeAt(i);
      const awayX = nodeX - x;
      const distance = Math.hypot(awayX, nodeY - y) || 1;
      const weight =
        Math.exp((-distance * distance) / (2 * radius * radius)) * 900;
      this.forces[i * 2] =
        weight * (dx * follow + (awayX / distance) * 9 * scale);
      this.forces[i * 2 + 1] = weight * (dy * follow + 13 * scale);
    }
    wake();
  }

  private lookAt([x, y]: Point) {
    const dx = x - this.face.x;
    const dy = y - this.face.y;
    const distance = Math.hypot(dx, dy) || 1;
    const amount = Math.min(5, distance / 14) * this.face.scale;
    this.gazeTarget = [(dx / distance) * amount, (dy / distance) * amount];
    wake();
  }

  private step(seconds: number): number {
    const { offsets, speeds, forces } = this;
    const damping = DAMPING * (this.pressedAt ? 3 : 1);
    let energy = 0;

    for (let i = 0; i < MOVING_NODES; i++) {
      const column = i % COLUMNS;
      const row = Math.floor(i / COLUMNS);
      // 아래로 갈수록 단단해서 머리가 더 많이 흔들린다.
      const home = HOME_FORCE * (0.8 + row * row * 0.22);
      for (let axis = 0; axis < 2; axis++) {
        const j = i * 2 + axis;
        let neighbors = offsets[j + COLUMNS * 2] - offsets[j];
        if (column > 0) neighbors += offsets[j - 2] - offsets[j];
        if (column < COLUMNS - 1) neighbors += offsets[j + 2] - offsets[j];
        if (row > 0) neighbors += offsets[j - COLUMNS * 2] - offsets[j];
        speeds[j] +=
          (-home * offsets[j] +
            LINK_FORCE * neighbors -
            damping * speeds[j] +
            forces[j]) *
          seconds;
      }
    }
    for (let j = 0; j < MOVING_NODES * 2; j++) {
      offsets[j] += speeds[j] * seconds;
      energy +=
        Math.abs(speeds[j]) + Math.abs(offsets[j]) * 4 + Math.abs(forces[j]);
    }
    for (const axis of [0, 1] as const) {
      const rest = this.gazeTarget[axis] - this.gaze[axis];
      this.gazeSpeed[axis] += (rest * 260 - this.gazeSpeed[axis] * 22) * seconds;
      this.gaze[axis] += this.gazeSpeed[axis] * seconds;
      energy += Math.abs(this.gazeSpeed[axis]) + Math.abs(rest) * 4;
    }
    return energy;
  }

  private draw() {
    this.body.setAttribute("d", toPath(this.outline, this.offsetAt));

    const { x, y, tilt, scale } = this.face;
    this.parts.forEach((part, index) => {
      const isEye = index < 2;
      const partX = x + FACE_POINTS[index][0] * scale;
      const partY = y + FACE_POINTS[index][1] * scale;
      const [dx, dy] = this.offsetAt(partX, partY);
      const [nextDx, nextDy] = this.offsetAt(partX + 10, partY);
      const lean =
        (Math.atan2(nextDy - dy, 10 + nextDx - dx) * 180 * 0.6) / Math.PI;
      const follow = isEye ? 1 : 0.7;
      const height = isEye ? scale * this.eyeHeight : scale;
      part.setAttribute(
        "transform",
        `translate(${(x + dx + this.gaze[0] * follow).toFixed(1)} ${(
          y +
          dy +
          this.gaze[1] * follow
        ).toFixed(1)}) rotate(${(tilt + lean).toFixed(1)}) scale(${scale.toFixed(
          3
        )} ${height.toFixed(3)})`
      );
    });
  }

  private setMood(mood: Mood) {
    this.parts.forEach((part, index) => {
      const { d, solid }: FacePart = MOODS[mood][index];
      part.setAttribute("d", d);
      part.toggleAttribute("data-solid", Boolean(solid));
    });
  }

  private blink() {
    BLINK.forEach((height, index) =>
      this.later(() => {
        this.eyeHeight = height;
        this.draw();
      }, index * 38)
    );
  }

  private scheduleBlink() {
    this.later(() => {
      if (!document.hidden && !this.pressedAt) this.blink();
      this.scheduleBlink();
    }, 2200 + Math.random() * 4200);
  }

  private toPoint(event: PointerEvent): Point {
    const box = this.svg.getBoundingClientRect();
    const ratio = this.svg.viewBox.baseVal.width / box.width;
    return [(event.clientX - box.left) * ratio, (event.clientY - box.top) * ratio];
  }

  /** 같은 그림판의 옆 친구들에게 거리만큼 늦고 약하게 전한다. */
  private spread(point: Point) {
    puddings.forEach((other) => {
      if (other === this || other.svg !== this.svg) return;
      const { x, y, scale } = other.placement;
      const distance = Math.hypot(x - point[0], y + 50 * scale - point[1]);
      other.lookAt(point);
      other.later(
        () =>
          other.poke(
            clamp(point[0], x - 70 * scale, x + 70 * scale),
            Math.max(y, point[1]),
            170 * scale * Math.exp(-distance / 420)
          ),
        distance * 0.55
      );
      other.later(() => {
        other.gazeTarget = [0, 0];
        wake();
      }, 1300);
    });
  }

  private listen() {
    const options = { signal: this.listeners.signal };

    this.group.addEventListener(
      "pointerdown",
      (event) => {
        if (event.button !== 0) return;
        this.group.setPointerCapture(event.pointerId);
        const point = this.toPoint(event);
        this.pressedAt = point;
        this.pulled = 0;
        clearTimeout(this.reactTimer);
        this.setMood("wow");
        this.lookAt(point);
        this.poke(...point, 520 * this.placement.scale);
        this.stretch(point, 0, 0);
        this.spread(point);
      },
      options
    );
    this.group.addEventListener(
      "pointermove",
      (event) => {
        if (!this.pressedAt) return;
        const point = this.toPoint(event);
        const dx = point[0] - this.pressedAt[0];
        const dy = point[1] - this.pressedAt[1];
        this.pulled = Math.max(this.pulled, Math.hypot(dx, dy));
        this.lookAt(point);
        this.stretch(this.pressedAt, dx, dy);
      },
      options
    );

    const release = (isTap: boolean) => {
      if (!this.pressedAt) return;
      this.pressedAt = null;
      this.forces.fill(0);
      this.react(this.pulled > 30 ? "laugh" : "happy");
      wake();
      if (isTap && this.onTap && this.pulled < TAP_DISTANCE) {
        this.later(this.onTap, prefersReducedMotion() ? 0 : TAP_DELAY);
      }
    };
    this.group.addEventListener("pointerup", () => release(true), options);
    this.group.addEventListener("pointercancel", () => release(false), options);
  }
}
