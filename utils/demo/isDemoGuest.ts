import type { NextRequest } from "next/server";
import { verifyAccessToken } from "@/utils/auth/tokenUtils";

/**
 * 테스트 유저의 요청인지 로그인 토큰으로 확인한다. 계정의 종류는 바뀌지 않으므로 DB를 보지 않는다.
 * 토큰은 middleware가 config/auth.ts의 경로에만 붙여 준다.
 */
export function isDemoGuest(request: NextRequest): boolean {
  const token = request.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token) return false;
  return verifyAccessToken(token).payload?.userInfo?.isDemoGuest === true;
}
