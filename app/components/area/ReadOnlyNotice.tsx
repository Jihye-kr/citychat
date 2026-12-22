"use client";

import Link from "next/link";
import { getAreaByRoomId } from "@/config/areas";
import { useAreaEntry } from "@/app/hooks/useAreaEntry";
import { ENTRY_MESSAGES, LOCATION_NOTICE } from "./entryMessages";
import styles from "./area.module.css";

interface ReadOnlyNoticeProps {
  roomId: number;
  onEntered: () => void;
}

/** 글을 쓸 수 없을 때 입력창 자리에 보여준다. */
export default function ReadOnlyNotice({
  roomId,
  onEntered,
}: ReadOnlyNoticeProps) {
  const area = getAreaByRoomId(roomId);
  const { status, start } = useAreaEntry(onEntered);

  if (!area) {
    return (
      <div className={styles.readOnly}>
        <p>지난 대화를 보관한 방이에요. 새 글은 쓸 수 없어요.</p>
        <Link href="/">동네 채팅방 고르기</Link>
      </div>
    );
  }

  return (
    <div className={styles.readOnly}>
      <p role="status">
        {ENTRY_MESSAGES[status] ||
          `${area.name} 근처에 있으면 글을 쓸 수 있어요.`}
      </p>
      <button
        className={styles.secondaryButton}
        onClick={() => start(area.id)}
        disabled={status === "locating" || status === "entering"}
      >
        내 위치 확인하기
      </button>
      <p className={styles.notice}>{LOCATION_NOTICE}</p>
    </div>
  );
}
