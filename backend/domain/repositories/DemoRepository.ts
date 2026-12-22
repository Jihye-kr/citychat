import type { DemoChat, DemoFact } from "../entities/DemoChat";

export interface DemoRepository {
  hasRun(roomId: number, slot: Date): Promise<boolean>;
  /** 최근 시연용 대화를 오래된 순서로 돌려준다. 테스트 유저가 쓴 글은 넣지 않는다. */
  getRecentContents(roomId: number): Promise<string[]>;
  /** 이미 더한 시간이면 저장하지 않고 false를 돌려준다. */
  add(
    roomId: number,
    slot: Date,
    facts: DemoFact[],
    chats: DemoChat[]
  ): Promise<boolean>;
  /** 오래된 시연용 글과 테스트 유저를 지운다. */
  clean(): Promise<void>;
}
