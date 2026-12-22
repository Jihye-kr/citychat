import { describe, expect, it } from "vitest";
import { formatSentAt } from "./formatSentAt";

// 한국 시간 2026-12-22 09:00
const NOW = Date.parse("2026-12-22T00:00:00Z");

describe("formatSentAt", () => {
  it("오늘과 어제는 한국 시간으로 나눈다", () => {
    expect(formatSentAt("2026-12-21T15:05:00Z", NOW)).toBe("오늘 00:05");
    expect(formatSentAt("2026-12-21T14:55:00Z", NOW)).toBe("어제 23:55");
  });

  it("그보다 오래되면 날짜만 적는다", () => {
    expect(formatSentAt("2026-12-19T03:00:00Z", NOW)).toBe("12월 19일");
  });
});
