"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * 글이 정해진 줄 수를 넘으면 말풍선에 data-folded를 붙인다. 줄 수는 CSS가 정한다.
 * 채팅 목록이 맨 아래로 내려가기 전에 높이가 정해지도록, 상태를 거치지 않고 바로 붙인다.
 */
export function useFold(isOpen: boolean) {
  const bubbleRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const text = textRef.current;
    if (!text) return;
    const measure = () =>
      bubbleRef.current?.toggleAttribute(
        "data-folded",
        text.scrollHeight > text.clientHeight + 1
      );
    measure();
    if (isOpen) return;

    // 화면 너비가 바뀌면 줄 수도 바뀐다.
    const observer = new ResizeObserver(measure);
    observer.observe(text);
    return () => observer.disconnect();
  }, [isOpen]);

  return { bubbleRef, textRef };
}
