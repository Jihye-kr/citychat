import type { NextRequest } from "next/server";
import { verifyAccessToken } from "./tokenUtils";

/** Authorization 헤더의 로그인 토큰에서 사용자 번호를 꺼낸다. */
export function getRequestUserId(request: NextRequest): number | null {
  const token = request.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token) return null;

  const result = verifyAccessToken(token);
  const userId = Number(result.payload?.userInfo?.id);
  return Number.isInteger(userId) && userId > 0 ? userId : null;
}
