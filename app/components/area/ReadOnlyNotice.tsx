"use client";

import { useState } from "react";
import { useAreaEntry } from "@/app/hooks/useAreaEntry";
import { useGoToSignin } from "@/app/hooks/useGoToSignin";
import { useToastStore } from "@/app/stores/useToastStore";
import { useUserStore } from "@/app/stores/useUserStore";
import { getAreaByRoomId, TRIAL_ROOM } from "@/config/areas";
import Button, { ButtonLink } from "../ui/Button";
import Dialog from "../ui/Dialog";
import EntryDialog from "./EntryDialog";
import styles from "./ReadOnlyNotice.module.css";

interface ReadOnlyNoticeProps {
  roomId: number;
  /** 글을 쓰다가 입장권 시간이 끝난 상태 */
  isExpired: boolean;
  onEntered: () => void;
}

/** 글을 쓸 수 없을 때 입력창 자리에 이유와 할 일을 보여준다. */
export default function ReadOnlyNotice({
  roomId,
  isExpired,
  onEntered,
}: ReadOnlyNoticeProps) {
  const area = getAreaByRoomId(roomId);
  const isLoggedIn = useUserStore((state) => state.user !== null);
  const showToast = useToastStore((state) => state.show);
  const goToSignin = useGoToSignin();
  const { status, start } = useAreaEntry(() => {
    showToast("ticket", `${area?.name} 입장권을 받았어요`);
    onEntered();
  });
  const [isProblemOpen, setIsProblemOpen] = useState(false);
  const [isExpiredOpen, setIsExpiredOpen] = useState(true);
  const isBusy = status === "locating" || status === "entering";

  // 체험 방은 로그인만 하면 쓸 수 있으므로, 읽기 전용이면 로그인이 필요한 상태다.
  if (roomId === TRIAL_ROOM.roomId || (area && !isLoggedIn)) {
    return (
      <Notice
        title="글을 쓰려면 로그인해 주세요"
        description="읽기는 로그인하지 않아도 돼요"
        action={
          <Button variant="line" onClick={goToSignin}>
            로그인
          </Button>
        }
      />
    );
  }

  if (!area) {
    return (
      <Notice
        title="보관된 방이에요"
        description="지난 대화만 읽을 수 있어요"
        action={
          <ButtonLink variant="line" href="/">
            구역 보기
          </ButtonLink>
        }
      />
    );
  }

  const locate = () => {
    setIsExpiredOpen(false);
    setIsProblemOpen(true);
    start(area.id);
  };

  const notice = isBusy
    ? { title: "위치를 확인하고 있어요", description: "잠시만 기다려 주세요" }
    : isExpired
      ? {
        title: "입장권 24시간이 끝났어요",
        description: "쓰던 글은 남겨 뒀어요",
      }
      : status === "denied"
        ? {
          title: "위치 권한이 꺼져 있어요",
          description: "허용하면 쓸 수 있어요",
        }
        : {
          title: "지금은 읽기만 할 수 있어요",
          description: `${area.name} 구역 안에서 쓸 수 있어요`,
        };

  return (
    <>
      <Notice
        {...notice}
        action={
          <Button variant="line" onClick={locate} disabled={isBusy}>
            {isExpired ? "다시 받기" : "위치 확인"}
          </Button>
        }
      />
      {isProblemOpen && (
        <EntryDialog
          status={status}
          onClose={() => setIsProblemOpen(false)}
          onRetry={locate}
          onSignin={goToSignin}
        />
      )}
      {isExpired && isExpiredOpen && (
        <Dialog
          icon="ticket"
          title="입장권 24시간이 끝났어요"
          description="쓰던 글은 남겨 뒀어요. 아직 구역 안이면 새 입장권을 받고 이어서 쓸 수 있어요."
          onClose={() => setIsExpiredOpen(false)}
          actions={
            <>
              <Button variant="line" onClick={() => setIsExpiredOpen(false)}>
                읽기만 하기
              </Button>
              <Button onClick={locate}>다시 받기</Button>
            </>
          }
        />
      )}
    </>
  );
}

function Notice({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action: React.ReactNode;
}) {
  return (
    <div className={styles.notice}>
      <div role="status">
        <p className={styles.title}>{title}</p>
        <p className={styles.description}>{description}</p>
      </div>
      {action}
    </div>
  );
}
