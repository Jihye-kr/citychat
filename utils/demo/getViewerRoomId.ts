import type { NextRequest } from "next/server";
import { isDemoRoomId, toDemoRoomId } from "@/config/demo";
import { isDemoGuest } from "./isDemoGuest";

/**
 * 요청한 사람이 볼 방 번호. 테스트 유저에게는 같은 동네의 시연용 방을 돌려준다.
 * 볼 수 없는 방이면 null이다. 시연용 방은 테스트 유저만 볼 수 있다.
 */
export function getViewerRoomId(
  request: NextRequest,
  roomId: number
): number | null {
  if (isDemoGuest(request)) return toDemoRoomId(roomId);
  return isDemoRoomId(roomId) ? null : roomId;
}
