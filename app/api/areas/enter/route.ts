import { NextRequest, NextResponse } from "next/server";
import { AREA_PASS_SECONDS, getAreaById } from "@/config/areas";
import { areaPassCookieName, issueAreaPass } from "@/utils/area/areaPass";
import { getRequestUserId } from "@/utils/auth/getRequestUserId";

// 구역 판정은 브라우저가 하고, 서버는 구역 id만 받는다. 좌표는 받지 않는다.
export async function POST(request: NextRequest) {
  const userId = await getRequestUserId(request);
  if (userId === null) {
    return NextResponse.json(
      { error: "로그인이 필요합니다." },
      { status: 401 }
    );
  }

  const body = await request.json().catch(() => null);
  const area = getAreaById(body?.areaId);
  if (!area) {
    return NextResponse.json(
      { error: "없는 구역입니다." },
      { status: 400 }
    );
  }

  const response = NextResponse.json({ roomId: area.roomId });
  response.cookies.set(
    areaPassCookieName(area.roomId),
    issueAreaPass(userId, area),
    {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: AREA_PASS_SECONDS,
    }
  );
  return response;
}
