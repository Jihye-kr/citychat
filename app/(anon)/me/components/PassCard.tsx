"use client";

import Link from "next/link";
import { useRemainingTime } from "@/app/hooks/useRemainingTime";
import { useRoomAccess } from "@/app/hooks/useRoomAccess";
import type { Area } from "@/config/areas";
import styles from "./PassCard.module.css";

/** 이 구역의 입장권이 살아 있을 때만 남은 시간을 보여준다. */
export default function PassCard({ area }: { area: Area }) {
  const { access, expiresAt } = useRoomAccess(area.roomId);
  const remaining = useRemainingTime(expiresAt);
  if (access !== "write") return null;

  return (
    <Link
      href={`/chatrooms/${area.roomId}`}
      data-tone={area.id}
      className={styles.card}
    >
      <span>
        <strong>{area.name}</strong>
        쓰기 입장권
      </span>
      <span className={styles.remaining}>
        <strong>{remaining}</strong>
        남았어요
      </span>
    </Link>
  );
}
