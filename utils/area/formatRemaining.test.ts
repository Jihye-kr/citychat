import { describe, expect, it } from "vitest";
import { formatRemaining } from "./formatRemaining";

const MINUTE = 60_000;

describe("formatRemaining", () => {
  it("시간과 분을 함께 적는다", () => {
    expect(formatRemaining((23 * 60 + 48) * MINUTE)).toBe("23시간 48분");
  });

  it("0인 단위는 적지 않는다", () => {
    expect(formatRemaining(24 * 60 * MINUTE)).toBe("24시간");
    expect(formatRemaining(10 * MINUTE)).toBe("10분");
  });

  it("1분이 안 남아도 1분으로 적는다", () => {
    expect(formatRemaining(5_000)).toBe("1분");
    expect(formatRemaining(-1)).toBe("1분");
  });
});
