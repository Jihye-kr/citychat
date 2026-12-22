import { cookies } from "next/headers";

/** 로그인한 사람의 토큰을 쿠키에 담는다. */
export async function setAuthCookies(
  accessToken: string,
  refreshToken: string
): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set("access-token", accessToken, {
    httpOnly: true,
    secure: true,
    maxAge: 3600, // 1시간
  });
  cookieStore.set("refresh-token", refreshToken, {
    httpOnly: true,
    secure: true,
    maxAge: 604800, // 7일
  });
}
