"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useCurrentUser } from "@/app/components/session/SessionProvider";
import { queryKeys } from "@/config/queryKeys";
import type { RoomPermission } from "@/utils/area/getRoomPermission";

export type RoomAccess = "checking" | "write" | "read";

const getPermission = async (roomId: number): Promise<RoomPermission> => {
  const res = await fetch(`/api/areas/pass?roomId=${roomId}`);
  return res.ok ? res.json() : { canWrite: false, expiresAt: null };
};

/**
 * 이 방에 글을 쓸 수 있는지 확인하고, 입장권이 만료되면 읽기 전용으로 바꾼다.
 * 로그인하지 않으면 읽기만 할 수 있다. expiresAt은 입장권 만료 시각(ms)이고,
 * 체험 방과 운영자처럼 입장권이 필요 없으면 null이다.
 * 만료된 뒤에도 expiresAt을 남겨 두어 만료와 구역 밖을 구분할 수 있게 한다.
 */
export function useRoomAccess(roomId: number) {
  const userId = useCurrentUser()?.id;
  const { data, isLoading, refetch } = useQuery({
    queryKey: queryKeys.roomAccess(userId, roomId),
    queryFn: () => getPermission(roomId),
    enabled: userId !== undefined,
    // 만료된 뒤에 다시 확인하면 expiresAt이 사라져 만료됐다는 안내를 할 수 없다.
    refetchOnReconnect: false,
  });
  const expiresAt = data?.expiresAt ?? null;

  const [expiredAt, setExpiredAt] = useState<number | null>(null);
  useEffect(() => {
    if (expiresAt === null) return;
    const timer = setTimeout(
      () => setExpiredAt(expiresAt),
      Math.max(0, expiresAt - Date.now())
    );
    return () => clearTimeout(timer);
  }, [expiresAt]);
  const isExpired = expiresAt !== null && expiredAt === expiresAt;

  const access: RoomAccess = isLoading
    ? "checking"
    : data?.canWrite && !isExpired
      ? "write"
      : "read";

  return { access, expiresAt, refresh: refetch };
}
