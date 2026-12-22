"use client";

import Link from "next/link";
import { useRemainingTime } from "@/app/hooks/useRemainingTime";
import { useRoomAccess } from "@/app/hooks/useRoomAccess";
import type { Area } from "@/config/areas";
import styles from "./PassCard.module.css";

/** 이 구역에 쓸 수 있을 때만 남은 시간을 보여준다. 운영자는 시간 제한이 없다. */
export default function PassCard({ area }: { area: Area }) {
  const { access, expiresAt } = useRoomAccess(area.roomId);
  const remaining = useRemainingTime(expiresAt);
  // 확인하는 동안에는 자리만 채워, 입장권이 없다는 안내가 먼저 보이지 않게 한다.
  if (access === "checking") return <span hidden />;
  if (access !== "write") return null;

  return (
    <Link
      href={`/chatrooms/${area.roomId}`}
      data-tone={area.id}
      className={styles.card}
    >
      <strong>{area.name} 입장권</strong>
      {remaining ? `${remaining} 남음` : "언제든 쓸 수 있어요"}
    </Link>
  );
}
