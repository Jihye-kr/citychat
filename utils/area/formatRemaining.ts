const MINUTE = 60_000;

/** 남은 시간을 "23시간 48분"처럼 적는다. 1분이 안 남아도 "1분"으로 적는다. */
export function formatRemaining(ms: number): string {
  const totalMinutes = Math.max(1, Math.ceil(ms / MINUTE));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return [hours > 0 && `${hours}시간`, minutes > 0 && `${minutes}분`]
    .filter(Boolean)
    .join(" ");
}
