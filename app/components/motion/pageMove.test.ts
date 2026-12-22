import { describe, expect, it } from "vitest";
import { getPageMove } from "./pageMove";

describe("getPageMove", () => {
  it("아래쪽 메뉴끼리는 놓인 순서대로 움직인다", () => {
    expect(getPageMove("/", "/me")).toBe("tab-next");
    expect(getPageMove("/me", "/me/chats")).toBe("tab-previous");
  });

  it("메뉴에 없는 화면은 앞으로 들어간다", () => {
    expect(getPageMove("/", "/chatrooms/101")).toBe("forward");
    expect(getPageMove("/me", "/me/account")).toBe("forward");
    expect(getPageMove("/signin", "/signup")).toBe("forward");
  });

  it("메뉴에 있는 화면으로 나오면 뒤로 움직인다", () => {
    expect(getPageMove("/chatrooms/101", "/")).toBe("back");
  });
});
