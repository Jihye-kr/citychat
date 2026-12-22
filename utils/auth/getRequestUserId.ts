import type { NextRequest } from "next/server";
import { SbUserRepository } from "@/backend/infrastructure/repositories/SbUserRepository";
import { createClient } from "@/utils/supabase/server";
import { verifyAccessToken } from "./tokenUtils";

/**
 * Authorization 헤더의 로그인 토큰에서 사용자 번호를 꺼낸다.
 * 토큰은 탈퇴한 뒤에도 만료될 때까지 유효하므로, 탈퇴한 사용자면 null을 돌려준다.
 */
export async function getRequestUserId(
  request: NextRequest
): Promise<number | null> {
  const token = request.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token) return null;

  const result = verifyAccessToken(token);
  const userId = Number(result.payload?.userInfo?.id);
  if (!Number.isInteger(userId) || userId <= 0) return null;

  const users = new SbUserRepository(await createClient());
  const user = await users.findOneByCriteria({ id: userId });
  return user && userId;
}
