// citychat 아이콘. 24칸에 선 굵기 1.75로 그렸고, fill이 있는 부분만 채운다.
import type { ReactNode } from "react";

export const ICONS = {
  home: (
    <>
      <path d="M4 20V9l8-5 8 5v11z" />
      <path fill="currentColor" d="M10 20v-6h4v6z" />
    </>
  ),
  chat: (
    <>
      <path d="M4 4h16v12h-9l-5 4.5V16H4z" />
      <circle fill="currentColor" cx="9" cy="10" r="1.3" />
      <circle fill="currentColor" cx="15" cy="10" r="1.3" />
    </>
  ),
  user: (
    <>
      <circle fill="currentColor" cx="12" cy="8" r="3.5" />
      <path d="M4.5 20.5c0-4.5 3-6.5 7.5-6.5s7.5 2 7.5 6.5" />
    </>
  ),
  back: (
    <>
      <path d="M14.5 5l-7 7 7 7" />
    </>
  ),
  next: (
    <>
      <path d="M9.5 5l7 7-7 7" />
    </>
  ),
  close: (
    <>
      <path d="M6 6l12 12M18 6L6 18" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5L21 21" />
    </>
  ),
  up: (
    <>
      <path d="M5 14.5l7-7 7 7" />
    </>
  ),
  down: (
    <>
      <path d="M5 9.5l7 7 7-7" />
    </>
  ),
  locate: (
    <>
      <circle cx="12" cy="12" r="7" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
      <circle fill="currentColor" cx="12" cy="12" r="2.5" />
    </>
  ),
  "locate-off": (
    <>
      <path d="M7 7a7 7 0 0 0 10 10M10 5.3A7 7 0 0 1 18.7 14M12 2v3M12 19v3M2 12h3M19 12h3M4 4l16 16" />
    </>
  ),
  ticket: (
    <>
      <path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4z" />
      <path d="M14.5 6v2M14.5 11v2M14.5 16v2" />
      <path fill="currentColor" d="M6.5 10h4v4h-4z" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  reply: (
    <>
      <path d="M9 5L4 10l5 5" />
      <path d="M4 10h10a6 6 0 0 1 6 6v3" />
    </>
  ),
  translate: (
    <>
      <path d="M3 5h11M8.5 3v2M12 5c-1 4-4.5 7.5-8.5 9M5.5 8.5c1.5 2.5 3.5 4.3 6 5.5" />
      <path d="M12.5 21L17 11l4.5 10M14 18h6" />
    </>
  ),
  send: (
    <>
      <path d="M4 4l17 8-17 8 2.5-8z" />
      <path d="M6.5 12H13" />
    </>
  ),
  warn: (
    <>
      <path d="M12 3.5L22 20.5H2z" />
      <path d="M12 10v5" />
      <circle fill="currentColor" cx="12" cy="17.6" r=".6" />
    </>
  ),
  retry: (
    <>
      <path d="M19.5 13a7.5 7.5 0 1 1-2.2-6.3L20 9.5" />
      <path d="M20 4v5.5h-5.5" />
    </>
  ),
  offline: (
    <>
      <path d="M2.5 9a14 14 0 0 1 5-3M11 5a14 14 0 0 1 10.5 4M6 13a9 9 0 0 1 4-2.2M15 11.3c1.1.4 2.1 1 3 1.7M4 3l16 18" />
      <circle fill="currentColor" cx="12" cy="18" r="1.5" />
    </>
  ),
  check: (
    <>
      <path d="M4.5 12.5l5 5 10-11" />
    </>
  ),
  edit: (
    <>
      <path d="M4 20l1-5L16 4l4 4L9 19z" />
      <path fill="currentColor" d="M4 20l1-5 4 4z" />
    </>
  ),
  logout: (
    <>
      <path d="M13 4H5v16h8M10 12h11M17 8l4 4-4 4" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
      <circle fill="currentColor" cx="12" cy="9.5" r="2" />
    </>
  ),
  read: (
    <>
      <path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z" />
      <circle fill="currentColor" cx="12" cy="12" r="2.5" />
    </>
  ),
  hide: (
    <>
      <path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z" />
      <path d="M5 20L19 4" />
    </>
  ),
  report: (
    <>
      <path d="M7 19v-7a5 5 0 0 1 10 0v7" />
      <path d="M12 2v2M4 5l1.5 1.5M20 5l-1.5 1.5" />
      <path fill="currentColor" d="M4 18h16v3H4z" />
    </>
  ),
  doc: (
    <>
      <path d="M5 3h10l4 4v14H5z" />
      <path fill="currentColor" d="M14 3l5 5h-5z" />
      <path d="M8.5 12h7M8.5 16h5" />
    </>
  ),
  archive: (
    <>
      <path fill="currentColor" d="M3 4h18v5H3z" />
      <path d="M5 9v11h14V9M10 13h4" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof ICONS;
