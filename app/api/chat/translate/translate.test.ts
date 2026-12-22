import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import jwt from "jsonwebtoken";
import { TranslateChatUseCase } from "@/backend/application/translations/usecases/TranslateChatUseCase";
import { TranslationRepository } from "@/backend/domain/repositories/TranslationRepository";
import { DAILY_TRANSLATION_LIMIT } from "@/config/translation";

vi.mock("server-only", () => ({}));
vi.mock("@/backend/infrastructure/repositories/SbUserRepository", () => ({
  SbUserRepository: class {
    findOneByCriteria = async ({ id }: { id: number }) => ({ id });
  },
}));
vi.mock("@/utils/supabase/server", () => ({ createClient: async () => ({}) }));

class FakeRepository implements TranslationRepository {
  chats = new Map([[1, "안녕하세요"], [2, "반가워요"]]);
  saved = new Map<string, string>();
  used = new Map<number, number>();

  async findChatContent(chatId: number) {
    return this.chats.get(chatId) ?? null;
  }
  async findSaved(chatId: number, lang: string) {
    return this.saved.get(`${chatId}:${lang}`) ?? null;
  }
  async save(chatId: number, lang: string, text: string) {
    this.saved.set(`${chatId}:${lang}`, text);
  }
  async useQuota(userId: number, limit: number) {
    const used = this.used.get(userId) ?? 0;
    if (used >= limit) return null;
    this.used.set(userId, used + 1);
    return "2026-12-22";
  }
  async refundQuota(userId: number) {
    this.used.set(userId, this.used.get(userId)! - 1);
  }
}

describe("글 번역", () => {
  let repository: FakeRepository;
  const translate = vi.fn();
  const run = (userId: number, chatId: number) =>
    new TranslateChatUseCase(repository, translate).execute(userId, chatId, "en");

  beforeEach(() => {
    repository = new FakeRepository();
    translate.mockReset().mockImplementation(async (text) => `[en] ${text}`);
  });

  it("두 번째 사람부터는 저장된 번역을 쓰고 횟수를 세지 않는다", async () => {
    const first = await run(7, 1);
    expect(await run(8, 1)).toEqual(first);
    expect(translate).toHaveBeenCalledTimes(1);
    expect(repository.used.get(8)).toBeUndefined();
  });

  it("한도를 다 쓰면 새 번역은 막고 저장된 번역은 보여준다", async () => {
    await run(8, 1);
    repository.used.set(7, DAILY_TRANSLATION_LIMIT);
    expect((await run(7, 2)).status).toBe("limit-reached");
    expect((await run(7, 1)).status).toBe("ok");
    expect(translate).toHaveBeenCalledTimes(1);
  });

  it("번역에 실패하면 횟수를 되돌리고 저장하지 않는다", async () => {
    translate.mockRejectedValue(new Error("실패"));
    await expect(run(7, 1)).rejects.toThrow();
    expect(repository.used.get(7)).toBe(0);
    expect(repository.saved.size).toBe(0);
  });

  it("가려진 글은 저장된 번역도 보여주지 않는다", async () => {
    await run(7, 1);
    repository.chats.delete(1);
    expect((await run(7, 1)).status).toBe("not-found");
  });

  it("저장에 실패해도 번역은 보여준다", async () => {
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    repository.save = async () => {
      throw new Error("저장 실패");
    };
    expect((await run(7, 1)).status).toBe("ok");
  });
});

describe("번역 요청 확인", () => {
  it.each([
    { text: "아무 글", targetLang: "en" },
    { chatId: 0, targetLang: "en" },
    { chatId: "1", targetLang: "en" },
    { chatId: 1, targetLang: "fr" },
    null,
  ])("잘못된 요청 %j는 400이다", async (body) => {
    process.env.JWT_SECRET_KEY = "test-secret";
    const { POST } = await import("./route");
    const token = jwt.sign({ userInfo: { id: 7 } }, "test-secret");
    const res = await POST(
      new NextRequest("http://localhost/api/chat/translate", {
        method: "POST",
        headers: { authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      })
    );
    expect(res.status).toBe(400);
  });
});
