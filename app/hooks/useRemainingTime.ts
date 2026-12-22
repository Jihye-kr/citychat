"use client";

import { useEffect, useState } from "react";
import { formatRemaining } from "@/utils/area/formatRemaining";

/** 만료 시각까지 남은 시간을 30초마다 고쳐 적는다. 만료가 없으면 null이다. */
export function useRemainingTime(expiresAt: number | null): string | null {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (expiresAt === null) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  return expiresAt === null ? null : formatRemaining(expiresAt - now);
}
