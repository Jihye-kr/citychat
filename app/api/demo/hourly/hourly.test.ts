import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import {
  AddHourlyDemoChatsUseCase,
  getChatCount,
  getSeoulTime,
} from "@/backend/application/demo/usecases/AddHourlyDemoChatsUseCase";
import { checkDraft } from "@/backend/application/demo/usecases/checkDraft";
import type { DemoChat, DemoFact } from "@/backend/domain/entities/DemoChat";
import type { DemoRepository } from "@/backend/domain/repositories/DemoRepository";
import { readCityData } from "@/backend/infrastructure/demo/seoulCityData";
import type { WriteRequest } from "@/backend/infrastructure/demo/writeDemoChats";
import { DEMO_AREAS } from "@/config/demo";

vi.mock("server-only", () => ({}));

const personas = DEMO_AREAS[0].personas;
const [a, b] = personas.map(({ nickname }) => nickname);
const START = new Date("2026-12-22T10:00:00Z");
const check = (
  draft: { nickname: string; content: string; replyTo: number | null }[],
  known = ""
) => checkDraft(draft, personas, known, START, 50 * 60_000);

describe("AI가 쓴 글 확인", () => {
  it("답글이 가리키는 자리와 태그를 맞추고 차례로 보낸다", () => {
    const chats = check([
      { nickname: "모르는사람", content: "안녕", replyTo: null },
      { nickname: a, content: "스케이트장 1,000원이래요 #스케이트", replyTo: null },
      { nickname: b, content: "오 진짜요?", replyTo: 1 },
    ], "1시간에 1000원");
    expect(chats.map(({ author, reply_to, tags }) => [author, reply_to, tags])).toEqual([
      ["demo_p01", null, ["스케이트"]],
      ["demo_p02", 0, []],
    ]);
    const times = chats.map(({ sent_at }) => Date.parse(sent_at));
    expect(times[0]).toBeGreaterThanOrEqual(START.getTime());
    expect(times[1]).toBeGreaterThan(times[0]);
    expect(times[1]).toBeLessThan(START.getTime() + 50 * 60_000);
  });

  it("사실에 없는 숫자와 링크가 든 글, 그 글에 단 답글은 뺀다", () => {
    expect(
      check([
        { nickname: a, content: "40분 기다렸어요", replyTo: null },
        { nickname: b, content: "헐", replyTo: 0 },
        { nickname: a, content: "https://a.kr 보세요", replyTo: null },
        { nickname: b, content: "아직 안 나온 글에 답글", replyTo: 9 },
      ], "12월 26일까지")
    ).toEqual([]);
  });
});

it("서울 도시데이터에서 동네 소식만 고른다", () => {
  const facts = readCityData(
    "강남역",
    {
      LIVE_PPLTN_STTS: [{ AREA_CONGEST_LVL: "붐빔" }],
      ROAD_TRAFFIC_STTS: { AVG_ROAD_DATA: { ROAD_TRAFFIC_IDX: "정체" } },
      WEATHER_STTS: [{ TEMP: "4.0", PCP_MSG: "비 또는 눈 소식이 없어요." }],
      ACDNT_CNTRL_STTS: "",
      EVENT_STTS: { EVENT_NM: "겨울 전시", EVENT_PLACE: "강남스퀘어" },
      LIVE_YNA_NEWS: [{ T: "강남역 소식" }, { T: "부산 소식" }],
    },
    ["강남역"]
  );
  expect(facts).toHaveLength(5);
  expect(facts.at(-1)).toBe("뉴스: 강남역 소식");
  expect(readCityData("강남역", {}, ["강남역"])).toEqual([]);
});

class FakeRepository implements DemoRepository {
  added = new Map<number, { facts: DemoFact[]; chats: DemoChat[] }>();
  clean = vi.fn(async () => {});
  async hasRun(roomId: number) {
    return this.added.has(roomId);
  }
  async getRecentContents() {
    return [];
  }
  async add(roomId: number, _: Date, facts: DemoFact[], chats: DemoChat[]) {
    this.added.set(roomId, { facts, chats });
    return true;
  }
}

describe("매시간 더하기", () => {
  const write = async ({ personas }: WriteRequest) => [
    { nickname: personas[0].nickname, content: "안녕하세요", replyTo: null },
  ];

  it("동네마다 자기 소식만 쓰고, 같은 시간에는 다시 쓰지 않는다", async () => {
    const repository = new FakeRepository();
    const writer = vi.fn(write);
    const useCase = new AddHourlyDemoChatsUseCase(repository, async () => [], writer);
    await useCase.execute(START);
    await useCase.execute(START);
    expect(writer).toHaveBeenCalledTimes(3);
    expect([...repository.added.keys()].sort()).toEqual([201, 202, 203]);
    const prompt = writer.mock.calls.find(([{ areaName }]) => areaName === "여의도")![0];
    expect(prompt.facts.length).toBeGreaterThan(0);
    expect(prompt.facts.every(({ text }) => /여의도|더현대/.test(text))).toBe(true);
  });

  it("지난 소식은 쓰지 않는다", async () => {
    const writer = vi.fn(write);
    await new AddHourlyDemoChatsUseCase(new FakeRepository(), async () => [], writer)
      .execute(new Date("2027-03-01T03:00:00Z"));
    expect(writer.mock.calls.every(([{ facts }]) => facts.length === 0)).toBe(true);
  });

  it("한 동네가 실패해도 나머지는 더하고 실패를 알린다", async () => {
    const repository = new FakeRepository();
    await expect(
      new AddHourlyDemoChatsUseCase(repository, async () => [], async (request) => {
        if (request.areaName === "여의도") throw new Error("실패");
        return write(request);
      }).execute(START)
    ).rejects.toThrow();
    expect([...repository.added.keys()].sort()).toEqual([201, 202]);
  });

  it("한국 시간으로 새벽에는 쉰다", () => {
    expect(getSeoulTime(new Date("2026-12-22T15:30:00Z"))).toEqual({
      date: "2026-12-23",
      hour: 0,
      label: "12월 23일 수요일 0시",
    });
    expect([1, 2, 6, 7].map(getChatCount)).toEqual([4, 0, 0, 4]);
  });
});

it("비밀값이 없거나 다르면 실행하지 않는다", async () => {
  const { GET } = await import("./route");
  const call = (authorization?: string) =>
    GET(
      new NextRequest("http://localhost/api/demo/hourly", {
        headers: authorization ? { authorization } : {},
      })
    );
  delete process.env.CRON_SECRET;
  expect((await call("Bearer undefined")).status).toBe(401);
  process.env.CRON_SECRET = "secret";
  expect((await call()).status).toBe(401);
  expect((await call("Bearer wrong")).status).toBe(401);
});
