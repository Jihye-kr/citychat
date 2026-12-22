import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "@/backend/domain/entities/User";
import type { SignupConsent } from "@/backend/domain/repositories/UserRepository";
import { LEGAL_VERSIONS } from "@/config/legal";

const PASSWORD = "password1!";

const db = vi.hoisted(() => ({
  users: new Map<number, User>(),
  consents: [] as SignupConsent[],
}));

vi.mock("server-only", () => ({}));
vi.mock("@/backend/infrastructure/repositories/SbUserRepository", () => ({
  SbUserRepository: class {
    async findOneByCriteria({ id }: { id?: number }) {
      return db.users.get(id ?? 0) ?? null;
    }
    async create(user: User, consent: SignupConsent) {
      db.consents.push(consent);
      return user;
    }
    async delete(id: number) {
      return db.users.delete(id);
    }
  },
}));
vi.mock("@/utils/supabase/server", () => ({ createClient: async () => ({}) }));

let DELETE: typeof import("./me/route").DELETE;
let POST: typeof import("./route").POST;
let refresh: typeof import("../auth/refresh/route").POST;
let enterArea: typeof import("../areas/enter/route").POST;

beforeAll(async () => {
  // tokenUtils가 불러올 때 키를 읽으므로 먼저 설정한다.
  process.env.JWT_SECRET_KEY = "access-secret";
  process.env.JWT_REFRESH_SECRET_KEY = "refresh-secret";
  ({ DELETE } = await import("./me/route"));
  ({ POST } = await import("./route"));
  ({ POST: refresh } = await import("../auth/refresh/route"));
  ({ POST: enterArea } = await import("../areas/enter/route"));
});

beforeEach(async () => {
  const hash = await bcrypt.hash(PASSWORD, 4);
  db.users = new Map([[7, new User(7, "jihye", hash, "지혜", "a@b.kr")]]);
  db.consents = [];
});

const send = (
  handler: (request: NextRequest) => Promise<Response>,
  body: unknown,
  userId?: number
) =>
  handler(
    new NextRequest("http://localhost/api", {
      method: "POST",
      body: JSON.stringify(body),
      headers:
        userId === undefined
          ? {}
          : {
            authorization: `Bearer ${jwt.sign(
              { userInfo: { id: userId } },
              "access-secret"
            )}`,
          },
    })
  );

describe("회원 탈퇴", () => {
  it("로그인하고 비밀번호가 맞아야 탈퇴한다", async () => {
    expect((await send(DELETE, { password: PASSWORD })).status).toBe(401);
    expect((await send(DELETE, { password: "wrong" }, 7)).status).toBe(400);
    expect((await send(DELETE, null, 7)).status).toBe(400);
    expect(db.users.has(7)).toBe(true);

    const res = await send(DELETE, { password: PASSWORD }, 7);
    expect(res.status).toBe(200);
    expect(db.users.has(7)).toBe(false);
    const cookies = res.headers.getSetCookie().join("\n");
    for (const name of ["access-token", "refresh-token", "area-pass-101"]) {
      expect(cookies).toContain(`${name}=;`);
    }
  });

  it("탈퇴하기 전에 받은 토큰은 더 이상 통하지 않는다", async () => {
    expect((await send(enterArea, { areaId: "yeouido" }, 7)).status).toBe(200);
    await send(DELETE, { password: PASSWORD }, 7);

    expect((await send(enterArea, { areaId: "yeouido" }, 7)).status).toBe(401);
    expect((await send(DELETE, { password: PASSWORD }, 7)).status).toBe(401);
    const refreshToken = jwt.sign({ id: 7 }, "refresh-secret");
    expect((await send(refresh, { refreshToken })).status).toBe(404);
  });
});

describe("가입 동의", () => {
  const form = {
    userId: "newbie",
    password: PASSWORD,
    nickname: "새회원",
    email: "new@b.kr",
    ageConfirmed: true,
    termsVersion: LEGAL_VERSIONS.terms,
    privacyVersion: LEGAL_VERSIONS.privacy,
  };

  it("동의한 시각과 문서 버전을 저장한다", async () => {
    expect((await send(POST, form)).status).toBe(201);
    expect(db.consents).toEqual([
      {
        agreedAt: expect.any(Date),
        termsVersion: LEGAL_VERSIONS.terms,
        privacyVersion: LEGAL_VERSIONS.privacy,
      },
    ]);
  });

  it.each([
    { ageConfirmed: undefined },
    { ageConfirmed: "true" },
    { termsVersion: undefined },
    { privacyVersion: "예전 버전" },
  ])("확인하지 않았거나 다른 버전이면 가입할 수 없다: %j", async (change) => {
    expect((await send(POST, { ...form, ...change })).status).toBe(400);
    expect(db.consents).toEqual([]);
  });
});
