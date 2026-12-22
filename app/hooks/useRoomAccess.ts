"use client";

import { useCallback, useEffect, useState } from "react";

export type RoomAccess = "checking" | "write" | "read";

/** 이 방에 글을 쓸 수 있는지 확인하고, 입장권이 만료되면 읽기 전용으로 바꾼다. */
export function useRoomAccess(roomId: number) {
  const [access, setAccess] = useState<RoomAccess>("checking");
  const [expiresAt, setExpiresAt] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(`/api/areas/pass?roomId=${roomId}`);
      const data = res.ok ? await res.json() : null;
      setAccess(data?.canWrite ? "write" : "read");
      setExpiresAt(data?.expiresAt ?? null);
    } catch {
      setAccess("read");
      setExpiresAt(null);
    }
  }, [roomId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (expiresAt === null) return;
    const timer = setTimeout(
      () => setAccess("read"),
      Math.max(0, expiresAt - Date.now())
    );
    return () => clearTimeout(timer);
  }, [expiresAt]);

  return { access, refresh };
}
