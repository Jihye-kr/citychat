import type { Ref } from "react";
import { getFace, getOutline, toPath, type Placement } from "./geometry";
import { FRIEND_COLORS, getFaceColor, MOODS } from "./shapes";
import styles from "./friends.module.css";

/** 친구 하나의 그림. svg 안에서만 쓴다. */
export default function FriendFigure({
  placement,
  width,
  height,
  ref,
}: {
  placement: Placement;
  /** 그림판의 크기 */
  width: number;
  height: number;
  ref?: Ref<SVGGElement>;
}) {
  const color = placement.color ?? FRIEND_COLORS[placement.id];
  const { x, y, tilt, scale } = getFace(placement);
  const transform = `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tilt}) scale(${scale.toFixed(3)})`;

  return (
    <g ref={ref} color={getFaceColor(color)}>
      <path fill={color} d={toPath(getOutline(placement, width, height))} />
      {MOODS[placement.mood].map(({ d, solid }, index) => (
        <path
          key={index}
          className={styles.part}
          d={d}
          data-solid={solid ? "" : undefined}
          transform={transform}
        />
      ))}
    </g>
  );
}
