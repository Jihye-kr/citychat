"use client";

import Avatar, { getAvatarLook } from "@/app/components/friends/Avatar";
import Icon, { type IconName } from "@/app/components/ui/Icon";
import IconButton from "@/app/components/ui/IconButton";
import Sheet from "@/app/components/ui/Sheet";
import styles from "./MessageMenu.module.css";

interface MessageMenuProps {
  sender: string;
  senderId?: number;
  content: string;
  isTranslationShown: boolean;
  /** 할 수 없는 일은 넘기지 않으면 메뉴에서 빠진다. */
  onReply?: () => void;
  onTranslate?: () => void;
  onHide?: () => void;
  onReport?: () => void;
  onClose: () => void;
}

/** 말풍선을 누르면 아래에서 올라오는 메뉴 */
export default function MessageMenu({
  sender,
  senderId,
  content,
  isTranslationShown,
  onReply,
  onTranslate,
  onHide,
  onReport,
  onClose,
}: MessageMenuProps) {
  const items: {
    icon: IconName;
    label: string;
    description?: string;
    run?: () => void;
  }[] = [
    { icon: "reply", label: "답글 달기", run: onReply },
    {
      icon: "translate",
      label: isTranslationShown ? "원문만 보기" : "번역하기",
      run: onTranslate,
    },
    {
      icon: "hide",
      label: "이 사람 글 숨기기",
      description: "나에게만 보이지 않아요",
      run: onHide,
    },
    { icon: "report", label: "신고하기", run: onReport },
  ];

  return (
    <Sheet
      aria-label="메시지 메뉴"
      onClose={onClose}
      head={
        <div className={styles.head}>
          <Avatar look={getAvatarLook(senderId ?? 0)} />
          <div className={styles.message}>
            <p className={styles.sender}>{sender}</p>
            <p className={styles.content}>{content}</p>
          </div>
          <IconButton icon="close" label="메뉴 닫기" onClick={onClose} />
        </div>
      }
    >
      {items.map(
        ({ icon, label, description, run }) =>
          run && (
            <button
              key={label}
              type="button"
              className={styles.item}
              onClick={() => {
                onClose();
                run();
              }}
            >
              <Icon name={icon} />
              <span>
                {label}
                {description && <small>{description}</small>}
              </span>
            </button>
          )
      )}
    </Sheet>
  );
}
