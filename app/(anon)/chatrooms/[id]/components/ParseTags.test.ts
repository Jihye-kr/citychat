import { describe, expect, it } from "vitest";
import { splitByKeyword, splitByTag } from "./ParseTags";

describe("splitByTag", () => {
  it("태그와 일반 글자를 나눈다", () => {
    expect(splitByTag("지금 #줄없음 이에요")).toEqual([
      { text: "지금 ", isTag: false },
      { text: "#줄없음", isTag: true },
      { text: " 이에요", isTag: false },
    ]);
  });
});

describe("splitByKeyword", () => {
  it("검색어를 모두 찾고 대소문자를 가리지 않는다", () => {
    expect(splitByKeyword("Cafe 옆 cafe", "cafe")).toEqual([
      { text: "Cafe", isMatch: true },
      { text: " 옆 ", isMatch: false },
      { text: "cafe", isMatch: true },
    ]);
  });

  it("특수문자를 글자 그대로 찾는다", () => {
    expect(splitByKeyword("50% (오늘만)", "(오늘만)")).toEqual([
      { text: "50% ", isMatch: false },
      { text: "(오늘만)", isMatch: true },
    ]);
  });

  it("검색어가 없으면 나누지 않는다", () => {
    expect(splitByKeyword("안녕", "")).toEqual([
      { text: "안녕", isMatch: false },
    ]);
  });
});
