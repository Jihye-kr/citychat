"use client";

import { useCallback, useEffect, useState } from "react";
import { useUserStore } from "@/app/stores/useUserStore";

export type RoomAccess = "checking" | "write" | "read";

/**
 * 이 방에 글을 쓸 수 있는지 확인하고, 입장권이 만료되면 읽기 전용으로 바꾼다.
 * 로그인하지 않으면 읽기만 할 수 있다. expiresAt은 입장권 만료 시각(ms)이고,
 * 체험 방과 운영자처럼 입장권이 필요 없으면 null이다.
 * 만료된 뒤에도 expiresAt을 남겨 두어 만료와 구역 밖을 구분할 수 있게 한다.
 */
export function useRoomAccess(roomId: number) {
  const isLoggedIn = useUserStore((state) => state.user !== null);
  const [access, setAccess] = useState<RoomAccess>("checking");
  const [expiresAt, setExpiresAt] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    if (!isLoggedIn) {
      setAccess("read");
      setExpiresAt(null);
      return;
    }
    try {
      const res = await fetch(`/api/areas/pass?roomId=${roomId}`);
      const data = res.ok ? await res.json() : null;
      setAccess(data?.canWrite ? "write" : "read");
      setExpiresAt(data?.expiresAt ?? null);
    } catch {
      setAccess("read");
      setExpiresAt(null);
    }
  }, [roomId, isLoggedIn]);

  useEffect(() => {
    // 방이나 로그인 상태가 바뀌면 앞에서 확인한 결과를 보여주지 않는다.
    setAccess("checking");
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

  return { access, expiresAt, refresh };
}
