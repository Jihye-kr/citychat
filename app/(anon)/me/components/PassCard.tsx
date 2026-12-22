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
  // 확인하는 중이라는 표시. 구역을 모두 확인할 때까지 page.module.css가 카드를 감춘다.
  if (access === "checking") return <span hidden />;
  if (access !== "write") return null;

  const time = remaining ? `${remaining} 남음` : "시간 제한 없음";

  return (
    // 서버에서 그린 뒤 몇 초 사이에 남은 시간이 바뀔 수 있다.
    <Link
      suppressHydrationWarning
      aria-label={`${area.name} 입장권, ${time}`}
      href={`/chatrooms/${area.roomId}`}
      data-tone={area.id}
      className={styles.card}
    >
      <strong>
        {area.name}
        <span className={styles.extra}> 입장권</span>
      </strong>
      <small suppressHydrationWarning>
        {remaining ?? "시간 제한 없음"}
        {remaining && <span className={styles.extra}> 남음</span>}
      </small>
    </Link>
  );
}
