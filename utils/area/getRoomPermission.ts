import type { User } from "@/backend/domain/entities/User";
import { getAreaByRoomId, TRIAL_ROOM } from "@/config/areas";
import { toDemoRoomId } from "@/config/demo";
import { areaPassCookieName, verifyAreaPass } from "./areaPass";

export interface RoomPermission {
  canWrite: boolean;
  /** 입장권 만료 시각(ms). 입장권이 필요 없거나 없으면 null */
  expiresAt: number | null;
}

interface CookieReader {
  get(name: string): { value: string } | undefined;
}

/** 이 사용자가 지금 이 방에 글을 쓸 수 있는지 확인한다. user는 DB에서 막 가져온 정보여야 한다. */
export function getRoomPermission(
  user: Pick<User, "id" | "userRole" | "isDemoGuest">,
  roomId: number,
  cookies: CookieReader
): RoomPermission {
  // 테스트 유저는 위치와 상관없이 모든 톡방의 시연용 방에 쓸 수 있다.
  if (user.isDemoGuest) {
    return { canWrite: toDemoRoomId(roomId) !== null, expiresAt: null };
  }

  // 운영자는 위치를 확인하지 않고 모든 구역에 쓸 수 있다.
  const needsNoPass =
    roomId === TRIAL_ROOM.roomId ||
    (user.userRole === "admin" && getAreaByRoomId(roomId) !== undefined);
  if (needsNoPass) return { canWrite: true, expiresAt: null };

  const pass = verifyAreaPass(
    cookies.get(areaPassCookieName(roomId))?.value,
    user.id,
    roomId
  );
  return { canWrite: pass !== null, expiresAt: pass?.expiresAt ?? null };
}
