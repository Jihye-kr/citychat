/** 로그인 뒤 돌아갈 주소. 다른 사이트로 보내지 않도록 앱 안의 경로만 허용한다. */
export function getReturnPath(search: string): string {
  const next = new URLSearchParams(search).get("next");
  if (!next) return "/";

  try {
    const base = "http://app.invalid";
    const url = new URL(next, base);
    return next.startsWith("/") && url.origin === base
      ? url.pathname + url.search
      : "/";
  } catch {
    return "/";
  }
}
