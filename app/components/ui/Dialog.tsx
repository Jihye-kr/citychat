"use client";

import { useId, type ReactNode } from "react";
import Lines from "./Lines";
import Sheet, { type SheetFriend } from "./Sheet";
import styles from "./Dialog.module.css";

interface DialogProps {
  friend: SheetFriend;
  title: string;
  description?: string;
  /** 아래쪽 버튼. 왼쪽부터 그만두기, 진행하기 순서로 둔다. */
  actions: ReactNode;
  onClose: () => void;
  children?: ReactNode;
}

/** 묻거나 알려주는 창. 화면에 그려지는 동안 열려 있다. */
export default function Dialog({
  friend,
  title,
  description,
  actions,
  onClose,
  children,
}: DialogProps) {
  const id = useId();

  return (
    <Sheet
      friend={friend}
      onClose={onClose}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-description` : undefined}
      head={
        <>
          <h2 id={`${id}-title`} className={styles.title}>
            {title}
          </h2>
          {description && (
            <p id={`${id}-description`} className={styles.description}>
              <Lines>{description}</Lines>
            </p>
          )}
        </>
      }
    >
      {children}
      <div className={styles.actions}>{actions}</div>
    </Sheet>
  );
}
