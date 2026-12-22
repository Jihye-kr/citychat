"use client";

import { useEffect, useRef } from "react";
import FriendFigure from "./FriendFigure";
import type { Placement } from "./geometry";
import { Pudding } from "./Pudding";
import styles from "./friends.module.css";

/** 화면이 밀려 들어와 멈출 즈음(ms) */
const ARRIVE_DELAY = 200;

interface FriendsProps {
  width: number;
  height: number;
  /** 뒤에 있는 친구부터 차례로 적는다. 화면이 다시 그려져도 같은 배열이어야 한다. */
  friends: readonly Placement[];
  /** 끌지 않고 눌렀을 때. 몇 번째 친구인지 전달한다. */
  onTap?: (index: number) => void;
}

/** 만지면 푸딩처럼 흔들리는 친구들. 부모의 너비를 채운다. */
export default function Friends({
  width,
  height,
  friends,
  onTap,
}: FriendsProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const groupRefs = useRef<(SVGGElement | null)[]>([]);
  const latestOnTap = useRef(onTap);
  useEffect(() => {
    latestOnTap.current = onTap;
  });

  // 화면을 내릴 일이 없으면 위아래로도 당길 수 있게 한다.
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      const { scrollHeight, clientHeight } = document.documentElement;
      const canScroll = scrollHeight > clientHeight + 1;
      svgRef.current?.toggleAttribute("data-free", !canScroll);
    });
    observer.observe(document.documentElement);
    observer.observe(document.body);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const puddings = friends.flatMap((placement, index) => {
      const group = groupRefs.current[index];
      if (!group) return [];
      return new Pudding(svg, group, placement, width, height, () =>
        latestOnTap.current?.(index)
      );
    });
    const timer = setTimeout(
      () => puddings.forEach((pudding) => pudding.hop(190, -0.8)),
      ARRIVE_DELAY
    );

    return () => {
      clearTimeout(timer);
      puddings.forEach((pudding) => pudding.destroy());
    };
  }, [friends, width, height]);

  return (
    <div className={styles.frame}>
      <svg
        ref={svgRef}
        aria-hidden="true"
        viewBox={`0 0 ${width} ${height}`}
        className={`${styles.friends} ${onTap ? styles.tappable : ""}`}
      >
        {friends.map((placement, index) => (
          <FriendFigure
            key={index}
            ref={(group) => {
              groupRefs.current[index] = group;
            }}
            placement={placement}
            width={width}
            height={height}
          />
        ))}
      </svg>
    </div>
  );
}
