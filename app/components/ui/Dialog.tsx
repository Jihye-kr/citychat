"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import Icon, { type IconName } from "./Icon";
import styles from "./Dialog.module.css";

interface DialogProps {
  icon: IconName;
  title: string;
  description?: string;
  /** 아래쪽 버튼. 왼쪽부터 그만두기, 진행하기 순서로 둔다. */
  actions: ReactNode;
  onClose: () => void;
  children?: ReactNode;
}

/** 입장권 모양 알림창. 화면에 그려지는 동안 열려 있다. */
export default function Dialog({
  icon,
  title,
  description,
  actions,
  onClose,
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-description` : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className={styles.head}>
        <Icon name={icon} size={32} />
      </div>
      <div className={styles.body}>
        <h2 id={`${id}-title`}>{title}</h2>
        {description && (
          <p id={`${id}-description`} className={styles.description}>
            {description}
          </p>
        )}
        {children}
        <div className={styles.actions}>{actions}</div>
      </div>
    </dialog>
  );
}
