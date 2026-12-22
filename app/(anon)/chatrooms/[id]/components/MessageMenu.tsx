"use client";

import { useEffect, useRef } from "react";
import Icon, { type IconName } from "@/app/components/ui/Icon";
import IconButton from "@/app/components/ui/IconButton";
import styles from "./MessageMenu.module.css";

interface MessageMenuProps {
  sender: string;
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
  content,
  isTranslationShown,
  onReply,
  onTranslate,
  onHide,
  onReport,
  onClose,
}: MessageMenuProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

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
    <dialog
      ref={ref}
      aria-label="메시지 메뉴"
      className={styles.sheet}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // 창 안쪽은 모두 .body가 덮으므로, dialog가 눌렸다면 바깥을 누른 것이다.
        if (event.target === ref.current) onClose();
      }}
    >
      <div className={styles.body}>
        <div className={styles.head}>
          <div className={styles.message}>
            <p className={styles.sender}>{sender}</p>
            <p className={styles.content}>{content}</p>
          </div>
          <IconButton icon="close" label="메뉴 닫기" onClick={onClose} />
        </div>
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
      </div>
    </dialog>
  );
}
