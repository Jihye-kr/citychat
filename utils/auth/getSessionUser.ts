import "server-only";
import { headers } from "next/headers";
import type { SessionUser } from "@/app/stores/useUserStore";
import { getRequestUser } from "./getRequestUser";

/** 서버에서 화면을 그릴 때 로그인한 사용자를 확인한다. 비밀번호는 화면으로 보내지 않는다. */
export async function getSessionUser(): Promise<SessionUser | null> {
  // 토큰은 middleware가 쿠키에서 꺼내 헤더에 넣는다. 만료됐으면 새로 받아 넣는다.
  const user = await getRequestUser(await headers());
  if (!user) return null;

  const { id, userId, nickname, email, language, deletedFlag, userRole } = user;
  return { id, userId, nickname, email, language, deletedFlag, userRole };
}
