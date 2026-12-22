"use client";

import Link from "next/link";
import Friends from "../friends/Friends";
import type { Placement } from "../friends/geometry";
import { usePageRouter } from "../motion/usePageRouter";
import { ROOMS } from "./rooms";
import styles from "./RoomPile.module.css";

interface Pile {
  width: number;
  height: number;
  friends: Placement[];
  /** 방 이름을 쓰는 자리 */
  labels: { x: number; y: number; align: "left" | "center" | "right" }[];
}

/** 좌우로 번갈아 서서 위아래로 포개진 모양 */
function createTallPile(
  width: number,
  height: number,
  step: number,
  scale: number
): Pile {
  const margin = 82 * scale;
  const isRight = (index: number) => index % 2 === 1;

  return {
    width,
    height,
    friends: ROOMS.map(({ friend, mood }, index) => {
      const y = 6 + index * step;
      const isLast = index === ROOMS.length - 1;
      const near = y + 150;
      const far = y + (isLast ? 126 : 215) * scale;
      return {
        id: friend,
        mood,
        x: isRight(index) ? width - margin : margin,
        y,
        scale,
        shoulders: isRight(index) ? [far, near] : [near, far],
        flipped: isRight(index),
      };
    }),
    labels: ROOMS.map((_, index) => ({
      x: isRight(index) ? 22 : 24,
      y: 6 + index * step + 108 * scale,
      align: isRight(index) ? "right" : "left",
    })),
  };
}

/** 넓은 화면에서 옆으로 늘어선 모양 */
function createWidePile(): Pile {
  const width = 1280;
  const height = 430;
  const scale = 1.5;
  const tops = [6, 76, 24, 96];
  const centerOf = (index: number) => 165 + index * 317;

  return {
    width,
    height,
    friends: ROOMS.map(({ friend, mood }, index) => ({
      id: friend,
      mood,
      x: centerOf(index),
      y: tops[index],
      scale,
      shoulders: [
        index === 0 ? tops[0] + 250 : height + 260,
        index === ROOMS.length - 1 ? tops[3] + 230 : height + 260,
      ],
    })),
    labels: ROOMS.map((_, index) => ({
      x: centerOf(index),
      y: tops[index] + 168,
      align: "center",
    })),
  };
}

const PILES = {
  phone: createTallPile(390, 492, 106, 0.98),
  sidebar: createTallPile(340, 600, 134, 1),
  wide: createWidePile(),
};

/** 친구들이 포개 선 톡방 목록. 친구를 누르면 그 방으로 들어간다. */
export default function RoomPile({
  shape,
  currentRoomId,
}: {
  shape: keyof typeof PILES;
  currentRoomId?: number;
}) {
  const router = usePageRouter();
  const { width, height, friends, labels } = PILES[shape];

  return (
    <div className={`${styles.pile} ${styles[shape]}`}>
      <Friends
        width={width}
        height={height}
        friends={friends}
        onTap={(index) => router.push(`/chatrooms/${ROOMS[index].roomId}`)}
      />
      <ul>
        {ROOMS.map((room, index) => {
          const { x, y, align } = labels[index];
          return (
            <li
              key={room.roomId}
              data-tone={room.friend}
              className={`${styles.label} ${styles[align]}`}
              style={{
                top: `${(y / height) * 100}%`,
                [align === "right" ? "right" : "left"]: `${(x / width) * 100}%`,
              }}
            >
              <Link
                href={`/chatrooms/${room.roomId}`}
                aria-current={
                  room.roomId === currentRoomId ? "page" : undefined
                }
              >
                <span className={styles.name}>{room.name}</span>
                <span className={styles.description}>{room.description}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
