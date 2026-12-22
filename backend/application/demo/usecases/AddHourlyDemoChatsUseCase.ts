import type { DemoFact, DraftChat } from "@/backend/domain/entities/DemoChat";
import type { DemoRepository } from "@/backend/domain/repositories/DemoRepository";
import type { WriteRequest } from "@/backend/infrastructure/demo/writeDemoChats";
import { getAreaById } from "@/config/areas";
import { DEMO_AREAS, toDemoRoomId, type DemoArea } from "@/config/demo";
import { CHECKED_FACTS } from "@/config/demoFacts";
import { checkDraft } from "./checkDraft";

const HOUR_MS = 60 * 60 * 1000;
/** 다음 대화가 오기 전에 끝나도록 한 시간보다 조금 짧게 나눠 보인다. */
const SPAN_MS = 50 * 60 * 1000;

/** 그 시간에 더할 글의 수. 새벽 2시부터 6시까지는 쉰다. */
export function getChatCount(hour: number): number {
  if (hour >= 2 && hour < 7) return 0;
  if (hour < 2 || hour === 7 || hour === 23) return 4;
  return [12, 18, 19, 20].includes(hour) ? 8 : 6;
}

/** 한국 시간. 서버의 시간대와 상관없이 같다. */
export function getSeoulTime(now: Date) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Seoul",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map(({ type, value }) => [type, value])
  );
  const date = `${parts.year}-${parts.month}-${parts.day}`;
  const weekday = now.toLocaleDateString("ko-KR", {
    timeZone: "Asia/Seoul",
    weekday: "long",
  });
  const hour = Number(parts.hour);
  return {
    date,
    hour,
    label: `${Number(parts.month)}월 ${Number(parts.day)}일 ${weekday} ${hour}시`,
  };
}

export class AddHourlyDemoChatsUseCase {
  constructor(
    private repository: DemoRepository,
    private getLiveFacts: (area: DemoArea) => Promise<DemoFact[]>,
    private write: (request: WriteRequest) => Promise<DraftChat[]>
  ) {}

  /** 세 동네에 이번 시간의 대화를 더한다. 한 동네가 실패해도 나머지는 더하고, 끝난 뒤에 알린다. */
  async execute(now: Date): Promise<void> {
    await this.repository.clean();

    const results = await Promise.allSettled(
      DEMO_AREAS.map((area) => this.addTo(area, now))
    );
    const errors = results.flatMap((result) =>
      result.status === "rejected" ? [result.reason] : []
    );
    if (errors.length > 0) {
      throw new AggregateError(errors, "시연용 대화를 더하지 못했습니다.");
    }
  }

  private async addTo(area: DemoArea, now: Date): Promise<void> {
    const { roomId, name } = getAreaById(area.id)!;
    const demoRoomId = toDemoRoomId(roomId)!;
    const slot = new Date(Math.floor(now.getTime() / HOUR_MS) * HOUR_MS);
    const { date, hour, label } = getSeoulTime(now);
    const count = getChatCount(hour);
    if (count === 0 || (await this.repository.hasRun(demoRoomId, slot))) return;

    const facts = [
      ...(await this.getLiveFacts(area)),
      ...CHECKED_FACTS.filter(
        ({ areaId, from, until }) =>
          areaId === area.id && from <= date && date <= until
      ).map(({ text, source }) => ({ text, source })),
    ];
    const draft = await this.write({
      areaName: name,
      now: label,
      count,
      personas: area.personas,
      facts,
      recent: await this.repository.getRecentContents(demoRoomId),
    });

    // 별명에 든 숫자(11번출구)와 지금 시각은 써도 된다.
    const known = [
      label,
      ...area.personas.map(({ nickname }) => nickname),
      ...facts.map(({ text }) => text),
    ].join(" ");
    const chats = checkDraft(draft, area.personas, known, now, SPAN_MS);
    if (chats.length === 0) {
      throw new Error(`${name}: 저장할 수 있는 글이 없습니다.`);
    }
    await this.repository.add(demoRoomId, slot, facts, chats);
  }
}
