import { beforeAll, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { getRoomName } from "@/config/areas";
import { fromDemoRoomId, toDemoRoomId } from "@/config/demo";

vi.mock("server-only", () => ({}));
vi.mock("@/utils/supabase/server", () => ({ createClient: async () => ({}) }));
vi.mock("@/backend/infrastructure/repositories/SbUserRepository", () => ({
  SbUserRepository: class {
    findOneByCriteria = async ({ id }: { id: number }) => ({
      id,
      isDemoGuest: id === GUEST.id,
    });
  },
}));

let getViewerRoomId: typeof import("@/utils/demo/getViewerRoomId").getViewerRoomId;
let pass: typeof import("../areas/pass/route").GET;
let me: typeof import("../users/me/route");

beforeAll(async () => {
  process.env.JWT_SECRET_KEY = "secret";
  ({ getViewerRoomId } = await import("@/utils/demo/getViewerRoomId"));
  ({ GET: pass } = await import("../areas/pass/route"));
  me = await import("../users/me/route");
});

const request = (userInfo?: object, path = "/", init = {}) =>
  new NextRequest(`http://localhost${path}`, {
    ...init,
    headers: userInfo
      ? { authorization: `Bearer ${jwt.sign({ userInfo }, "secret")}` }
      : {},
  });
const GUEST = { id: 9, isDemoGuest: true };

describe("테스트 유저", () => {
  it("시연용 방만 보고, 다른 사람은 시연용 방을 볼 수 없다", () => {
    expect(getViewerRoomId(request(GUEST).headers, 101)).toBe(201);
    expect(getViewerRoomId(request(GUEST).headers, 201)).toBeNull();
    expect(getViewerRoomId(request(GUEST).headers, 7)).toBeNull();
    for (const user of [undefined, { id: 7 }]) {
      expect(getViewerRoomId(request(user).headers, 101)).toBe(101);
      expect(getViewerRoomId(request(user).headers, 201)).toBeNull();
    }
  });

  it("모든 톡방에 쓸 수 있고, 없는 방에는 못 쓴다", async () => {
    const canWrite = async (roomId: number) =>
      (await (await pass(request(GUEST, `/?roomId=${roomId}`))).json()).canWrite;
    for (const roomId of [101, 102, 103, 104]) {
      expect(await canWrite(roomId)).toBe(true);
      expect(getRoomName(fromDemoRoomId(toDemoRoomId(roomId)!))).toBe(getRoomName(roomId));
    }
    expect(await canWrite(1)).toBe(false);
  });

  it("닉네임과 비밀번호를 바꾸거나 탈퇴할 수 없다", async () => {
    const init = { method: "POST", body: JSON.stringify({ nickname: "운영자" }) };
    expect((await me.PATCH(request(GUEST, "/", init))).status).toBe(403);
    expect((await me.DELETE(request(GUEST, "/", init))).status).toBe(403);
  });

  it("DB에 넣은 비밀번호 자리 값으로는 로그인할 수 없다", async () => {
    expect(await bcrypt.compare("!", "!")).toBe(false);
  });
});
