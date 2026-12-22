"use client";

import Link from "next/link";
import AreaArt from "@/app/components/ui/AreaArt";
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
    <Link href={`/chatrooms/${area.roomId}`} className={styles.card}>
      <span className={styles.art}>
        <AreaArt areaId={area.id} />
      </span>
      <span className={styles.stub}>
        {area.name} 쓰기 입장권
        <strong>{remaining}</strong>
        남았어요
      </span>
    </Link>
  );
}
