"use client";

import { useEffect } from "react";
import { useToastStore } from "@/app/stores/useToastStore";
import Icon from "./Icon";
import styles from "./Toast.module.css";

const VISIBLE_MS = 4000;

/** 끝난 일을 화면 아래에 잠깐 알린다. */
export default function Toast() {
  const toast = useToastStore((state) => state.toast);
  const hide = useToastStore((state) => state.hide);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(hide, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast, hide]);

  return (
    <div role="status" className={styles.region}>
      {toast && (
        <p key={toast.id} className={styles.toast}>
          <Icon name={toast.icon} size={18} />
          {toast.text}
          {toast.action && (
            <button
              type="button"
              className={styles.action}
              onClick={() => {
                toast.action?.run();
                hide();
              }}
            >
              {toast.action.label}
            </button>
          )}
        </p>
      )}
    </div>
  );
}
