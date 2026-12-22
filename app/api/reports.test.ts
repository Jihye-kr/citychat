import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

vi.mock("server-only", () => ({}));
vi.mock("@/backend/infrastructure/repositories/SbUserRepository", () => ({
  SbUserRepository: class {
    findOneByCriteria = async ({ id }: { id: number }) => ({ id });
  },
}));

const SECRET = "test-secret";
const ADMIN_ID = 1;

/** Supabase로 나가는 요청을 받아 정해 둔 값을 돌려준다. */
const supabase = vi.fn<(path: string, url: URL) => unknown>();

beforeAll(() => {
  process.env.JWT_SECRET_KEY = SECRET;
  process.env.NEXT_SUPABASE_URL = "http://supabase.test";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-key";
});

beforeEach(() => {
  supabase.mockReset();
  vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = new URL(String(input));
    return Response.json(supabase(url.pathname.replace("/rest/v1", ""), url));
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

const request = (path: string, body?: unknown, userInfo?: object) =>
  new NextRequest(`http://localhost${path}`, {
    method: body === undefined ? "GET" : "POST",
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: userInfo
      ? { authorization: `Bearer ${jwt.sign({ userInfo }, SECRET)}` }
      : {},
  });

describe("운영자 API", () => {
  const status = { chatId: 10, status: "hidden" };

  beforeEach(() => {
    supabase.mockImplementation((path, url) => {
      if (path !== "/users") return true;
      const isAdmin =
        url.searchParams.get("id") === `eq.${ADMIN_ID}` &&
        url.searchParams.get("user_role") === "eq.admin";
      return isAdmin ? [{ id: ADMIN_ID }] : [];
    });
  });

  it("로그인하지 않으면 401이다", async () => {
    const { GET, PATCH } = await import("./admin/reports/route");
    expect((await GET(request("/api/admin/reports"))).status).toBe(401);
    expect((await PATCH(request("/api/admin/reports", status))).status).toBe(401);
    expect(supabase).not.toHaveBeenCalled();
  });

  it("토큰에 운영자라고 적혀 있어도 DB에서 아니면 403이다", async () => {
    const { GET, PATCH } = await import("./admin/reports/route");
    const user = { id: 7, userRole: "admin" };
    const responses = [
      await GET(request("/api/admin/reports", undefined, user)),
      await PATCH(request("/api/admin/reports", status, user)),
    ];
    expect(responses.map((res) => res.status)).toEqual([403, 403]);
    expect(supabase.mock.calls.every(([path]) => path === "/users")).toBe(true);
  });

  it("운영자는 글을 가릴 수 있고, 없는 상태로는 바꿀 수 없다", async () => {
    const { PATCH } = await import("./admin/reports/route");
    const patch = (body: unknown) =>
      PATCH(request("/api/admin/reports", body, { id: ADMIN_ID }));
    expect((await patch(status)).status).toBe(204);
    expect((await patch({ ...status, status: "deleted" })).status).toBe(400);
    expect((await patch(null)).status).toBe(400);
  });
});

describe("신고", () => {
  it("로그인해야 하고, 신고할 수 없는 글이면 404다", async () => {
    const { POST } = await import("./chat/reports/route");
    const report = (body: unknown, userInfo?: object) =>
      POST(request("/api/chat/reports", body, userInfo));

    expect((await report({ chatId: 10 })).status).toBe(401);
    expect((await report({ chatId: "10" }, { id: 7 })).status).toBe(400);
    supabase.mockReturnValue(false);
    expect((await report({ chatId: 10 }, { id: 7 })).status).toBe(404);
    supabase.mockReturnValue(true);
    expect((await report({ chatId: 10 }, { id: 7 })).status).toBe(204);
  });
});

describe("가린 글", () => {
  it("대화 기록에 자리는 남기고 내용은 보내지 않는다", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    const row = { chat_room_id: 101, user_id: 7, users: { nickname: "역삼곰" } };
    supabase.mockReturnValue([
      { ...row, id: 1, content: "보이는 글", deleted_flag: false },
      { ...row, id: 2, content: "비밀 내용", deleted_flag: true },
    ]);
    const { GET } = await import("./chat/logs/route");
    const res = await GET(request("/api/chat/logs?roomId=101&days=30"));
    const text = await res.text();
    expect(text).not.toContain("비밀 내용");
    expect(JSON.parse(text)).toMatchObject([
      { id: 1, content: "보이는 글", deletedFlag: false },
      { id: 2, content: "", deletedFlag: true },
    ]);
  });
});
