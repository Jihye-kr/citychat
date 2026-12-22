const DAY = 24 * 60 * 60_000;

const inSeoul = (date: Date | number, options: Intl.DateTimeFormatOptions) =>
  new Date(date).toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
    ...options,
  });

/** 쓴 때를 "오늘 12:09", "어제 19:30", "12월 19일"처럼 적는다. 한국 시간 기준이다. */
export function formatSentAt(sentAt: string, now = Date.now()): string {
  const toDay = (date: Date | number) =>
    inSeoul(date, { year: "numeric", month: "long", day: "numeric" });
  const date = new Date(sentAt);
  const time = inSeoul(date, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });

  if (toDay(date) === toDay(now)) return `오늘 ${time}`;
  if (toDay(date) === toDay(now - DAY)) return `어제 ${time}`;
  return inSeoul(date, { month: "long", day: "numeric" });
}
