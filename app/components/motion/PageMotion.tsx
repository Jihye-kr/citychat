"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { notifyPageChanged } from "./pageMove";
import { usePageRouter } from "./usePageRouter";

/** 앱 안의 모든 링크가 같은 방식으로 화면을 옮기게 한다. 레이아웃에 한 번만 둔다. */
export default function PageMotion() {
  const pathname = usePathname();
  const router = usePageRouter();

  useEffect(notifyPageChanged, [pathname]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        !(event.target instanceof Element)
      ) {
        return;
      }
      const link = event.target.closest("a[href]");
      const href = link?.getAttribute("href");
      if (!href?.startsWith("/") || link?.hasAttribute("target")) return;

      event.preventDefault();
      router.push(href);
    };
    // next/link보다 먼저 받아야 하므로 내려가는 단계에서 듣는다.
    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  });

  return null;
}
