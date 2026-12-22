import { describe, expect, it } from "vitest";
import { getReturnPath } from "./returnPath";

const withNext = (next: string) => `?next=${encodeURIComponent(next)}`;

describe("getReturnPath", () => {
  it("앱 안의 경로로 돌아간다", () => {
    expect(getReturnPath(withNext("/chatrooms/104"))).toBe("/chatrooms/104");
    expect(getReturnPath("")).toBe("/");
  });

  it.each([
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/\t/evil.example",
    "javascript:alert(1)",
    "chatrooms/104",
  ])("다른 곳으로 보내는 값은 홈으로 바꾼다: %s", (next) => {
    expect(getReturnPath(withNext(next))).toBe("/");
  });
});
