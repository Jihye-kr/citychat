"use client";

import { useMemo } from "react";
import Friends from "./Friends";
import type { FriendId, Mood } from "./shapes";
import styles from "./Stage.module.css";

const WIDTH = 390;

/** 화면 아래쪽을 가득 채우고 선 친구 하나 */
export default function Stage({
  friend,
  mood,
  height = 390,
  scale = 1.6,
}: {
  friend: FriendId;
  mood: Mood;
  height?: number;
  scale?: number;
}) {
  const friends = useMemo(() => {
    const shoulder = Math.min(10 + 200 * scale, height * 0.82);
    return [
      {
        id: friend,
        mood,
        x: WIDTH / 2,
        y: 10,
        scale,
        shoulders: [shoulder, shoulder] as const,
      },
    ];
  }, [friend, mood, height, scale]);

  return (
    <div className={styles.stage}>
      <Friends width={WIDTH} height={height} friends={friends} />
    </div>
  );
}
