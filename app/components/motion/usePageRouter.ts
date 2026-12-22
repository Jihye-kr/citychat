"use client";

import { usePathname, useRouter } from "next/navigation";
import { getPageMove, movePage } from "./pageMove";

/** useRouter와 같지만 화면이 바뀔 때 정해진 방향으로 움직인다. */
export function usePageRouter() {
  const router = useRouter();
  const pathname = usePathname();

  const move = (href: string, navigate: () => void) => {
    const { pathname: next } = new URL(href, window.location.href);
    // 같은 화면이면 주소 뒷부분만 바뀌므로 움직이지 않는다.
    if (next === pathname) return navigate();
    movePage(getPageMove(pathname, next), navigate);
  };

  return {
    push: (href: string) => move(href, () => router.push(href)),
    replace: (href: string) => move(href, () => router.replace(href)),
    back: () => movePage("back", () => router.back()),
  };
}
