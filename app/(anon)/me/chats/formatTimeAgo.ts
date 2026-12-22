/** 지난 시간을 "3분 전"처럼 적는다. */
export function formatTimeAgo(sentAt: string, now = Date.now()): string {
  const minutes = Math.floor((now - new Date(sentAt).getTime()) / 60_000);

  if (minutes < 1) return "방금";
  if (minutes < 60) return `${minutes}분 전`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}시간 전`;
  return `${Math.floor(minutes / (60 * 24))}일 전`;
}
