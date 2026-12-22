import { NextRequest, NextResponse } from "next/server";
import { getAreaByRoomId, TRIAL_ROOM } from "@/config/areas";
import { toDemoRoomId } from "@/config/demo";
import { areaPassCookieName, verifyAreaPass } from "@/utils/area/areaPass";
import { getRequestUserId } from "@/utils/auth/getRequestUserId";
import { isAdmin } from "@/utils/auth/isAdmin";
import { isDemoGuest } from "@/utils/demo/isDemoGuest";
import { createClient } from "@/utils/supabase/server";

// 지금 이 방에 글을 쓸 수 있는지 알려준다.
export async function GET(request: NextRequest) {
  const userId = await getRequestUserId(request);
  if (userId === null) {
    return NextResponse.json(
      { error: "로그인이 필요합니다." },
      { status: 401 }
    );
  }

  const roomId = Number(request.nextUrl.searchParams.get("roomId"));
  if (!Number.isInteger(roomId) || roomId <= 0) {
    return NextResponse.json(
      { error: "roomId가 올바르지 않습니다." },
      { status: 400 }
    );
  }

  // 테스트 유저는 위치와 상관없이 모든 톡방의 시연용 방에 쓸 수 있다.
  if (isDemoGuest(request)) {
    return NextResponse.json({
      canWrite: toDemoRoomId(roomId) !== null,
      expiresAt: null,
    });
  }

  if (roomId === TRIAL_ROOM.roomId) {
    return NextResponse.json({ canWrite: true, expiresAt: null });
  }

  // 운영자는 위치를 확인하지 않고 모든 구역에 쓸 수 있다.
  if (getAreaByRoomId(roomId) && (await isAdmin(await createClient(), userId))) {
    return NextResponse.json({ canWrite: true, expiresAt: null });
  }

  const pass = verifyAreaPass(
    request.cookies.get(areaPassCookieName(roomId))?.value,
    userId,
    roomId
  );
  return NextResponse.json({
    canWrite: pass !== null,
    expiresAt: pass?.expiresAt ?? null,
  });
}
