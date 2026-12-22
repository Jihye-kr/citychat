"use client";

import { useEffect } from "react";
import { useToastStore } from "@/app/stores/useToastStore";

const WARN_BEFORE = 10 * 60_000;

/** 입장권이 끝나기 10분 전에 한 번 알린다. */
export function usePassWarning(expiresAt: number | null) {
  const showToast = useToastStore((state) => state.show);

  useEffect(() => {
    if (expiresAt === null) return;
    const delay = expiresAt - WARN_BEFORE - Date.now();
    if (delay < 0) return;
    const timer = setTimeout(
      () => showToast("입장권이 10분 남았어요"),
      delay
    );
    return () => clearTimeout(timer);
  }, [expiresAt, showToast]);
}
