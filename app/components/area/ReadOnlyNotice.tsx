"use client";

import Link from "next/link";
import { getAreaByRoomId, TRIAL_ROOM } from "@/config/areas";
import { useAreaEntry } from "@/app/hooks/useAreaEntry";
import { useGoToSignin } from "@/app/hooks/useGoToSignin";
import { useUserStore } from "@/app/stores/useUserStore";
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
  const isLoggedIn = useUserStore((state) => state.user !== null);
  const goToSignin = useGoToSignin();
  const { status, start } = useAreaEntry(onEntered);

  // 체험 방은 로그인만 하면 쓸 수 있으므로, 읽기 전용이면 로그인이 필요한 상태다.
  const isTrialRoom = roomId === TRIAL_ROOM.roomId;
  if (isTrialRoom || (area && (!isLoggedIn || status === "signin"))) {
    return (
      <div className={styles.readOnly}>
        <p>
          {isTrialRoom
            ? "로그인하면 글을 쓸 수 있어요."
            : `로그인하고 ${area?.name} 근처에 있으면 글을 쓸 수 있어요.`}
        </p>
        <button className={styles.secondaryButton} onClick={goToSignin}>
          로그인하기
        </button>
      </div>
    );
  }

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
