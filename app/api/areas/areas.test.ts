import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

vi.mock("server-only", () => ({}));
vi.mock("@/backend/infrastructure/repositories/SbUserRepository", () => ({
  SbUserRepository: class {
    findOneByCriteria = async ({ id }: { id: number }) => ({ id });
  },
}));
vi.mock("@/utils/supabase/server", () => ({ createClient: async () => ({}) }));
const ADMIN_ID = 1;
vi.mock("@/utils/auth/isAdmin", () => ({
  isAdmin: async (_: unknown, userId: number) => userId === ADMIN_ID,
}));

const SECRET = "test-secret";
let POST: typeof import("./enter/route").POST;
let GET: typeof import("./pass/route").GET;

beforeAll(async () => {
  // tokenUtils가 불러올 때 키를 읽으므로 먼저 설정한다.
  process.env.JWT_SECRET_KEY = SECRET;
  ({ POST } = await import("./enter/route"));
  ({ GET } = await import("./pass/route"));
});

afterEach(() => {
  vi.useRealTimers();
});

const login = (id: number) =>
  `Bearer ${jwt.sign({ userInfo: { id } }, SECRET, { expiresIn: "7d" })}`;

const enter = (body: unknown, authorization?: string) =>
  POST(
    new NextRequest("http://localhost/api/areas/enter", {
      method: "POST",
      body: JSON.stringify(body),
      headers: authorization ? { authorization } : {},
    })
  );

const checkPass = async (
  roomId: number,
  cookie: string,
  authorization: string
) => {
  const res = await GET(
    new NextRequest(`http://localhost/api/areas/pass?roomId=${roomId}`, {
      headers: { cookie, authorization },
    })
  );
  return res.json();
};

const enterYeouido = async (userId: number) => {
  const res = await enter({ areaId: "yeouido" }, login(userId));
  expect(res.status).toBe(200);
  return `area-pass-103=${res.cookies.get("area-pass-103")!.value}`;
};

describe("구역 입장", () => {
  it("로그인하지 않으면 401, 없는 구역이면 400이다", async () => {
    expect((await enter({ areaId: "yeouido" })).status).toBe(401);
    expect((await enter({ areaId: "busan" }, login(7))).status).toBe(400);
    expect((await enter(null, login(7))).status).toBe(400);
  });

  it("입장하면 24시간 동안 쓸 수 있고 그 뒤에는 읽기만 된다", async () => {
    vi.useFakeTimers();
    const cookie = await enterYeouido(7);
    const auth = login(7);
    expect((await checkPass(103, cookie, auth)).canWrite).toBe(true);
    vi.advanceTimersByTime(24 * 60 * 60 * 1000 + 1000);
    expect(await checkPass(103, cookie, auth)).toEqual({
      canWrite: false,
      expiresAt: null,
    });
  });

  it("다른 사용자나 다른 방에는 통하지 않는다", async () => {
    const cookie = await enterYeouido(7);
    expect((await checkPass(103, cookie, login(8))).canWrite).toBe(false);
    const moved = cookie.replace("area-pass-103", "area-pass-101");
    expect((await checkPass(101, moved, login(7))).canWrite).toBe(false);
  });

  it("로그인 토큰을 입장권으로, 입장권을 로그인 토큰으로 쓸 수 없다", async () => {
    const forged = jwt.sign({ userId: 7, roomId: 103 }, SECRET, {
      expiresIn: "1h",
    });
    expect(
      (await checkPass(103, `area-pass-103=${forged}`, login(7))).canWrite
    ).toBe(false);

    const pass = (await enterYeouido(7)).split("=")[1];
    expect((await enter({ areaId: "yeouido" }, `Bearer ${pass}`)).status).toBe(401);
  });

  it("체험 방은 입장권 없이도 로그인만 하면 쓸 수 있다", async () => {
    expect(await checkPass(104, "", login(7))).toEqual({
      canWrite: true,
      expiresAt: null,
    });
    const res = await GET(
      new NextRequest("http://localhost/api/areas/pass?roomId=104")
    );
    expect(res.status).toBe(401);
  });

  it("운영자는 입장권 없이 모든 구역에 쓸 수 있지만, 없는 방에는 못 쓴다", async () => {
    const canWrite = async (roomId: number, userId: number) =>
      (await checkPass(roomId, "", login(userId))).canWrite;
    for (const roomId of [101, 102, 103]) {
      expect(await canWrite(roomId, ADMIN_ID)).toBe(true);
      expect(await canWrite(roomId, 7)).toBe(false);
    }
    expect(await canWrite(1, ADMIN_ID)).toBe(false);
  });
});

describe("번역", () => {
  it("로그인하지 않으면 유료 API를 부르지 않는다", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");
    const { POST: translate } = await import("../chat/translate/route");
    const res = await translate(
      new NextRequest("http://localhost/api/chat/translate", {
        method: "POST",
        body: JSON.stringify({ chatId: 1, targetLang: "en" }),
      })
    );
    expect(res.status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
    fetchMock.mockRestore();
  });
});
