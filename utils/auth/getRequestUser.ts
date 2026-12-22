import type { NextRequest } from "next/server";
import type { User } from "@/backend/domain/entities/User";
import { SbUserRepository } from "@/backend/infrastructure/repositories/SbUserRepository";
import { createClient } from "@/utils/supabase/server";
import { verifyAccessToken } from "./tokenUtils";

/**
 * Authorization 헤더의 로그인 토큰으로 지금의 사용자 정보를 DB에서 가져온다.
 * 토큰은 탈퇴한 뒤에도 만료될 때까지 유효하므로, 탈퇴한 사용자면 null을 돌려준다.
 */
export async function getRequestUser(headers: Headers): Promise<User | null> {
  const token = headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token) return null;

  const result = verifyAccessToken(token);
  const userId = Number(result.payload?.userInfo?.id);
  if (!Number.isInteger(userId) || userId <= 0) return null;

  const users = new SbUserRepository(await createClient());
  return users.findOneByCriteria({ id: userId });
}

export async function getRequestUserId(
  request: NextRequest
): Promise<number | null> {
  const user = await getRequestUser(request.headers);
  return user && user.id;
}
