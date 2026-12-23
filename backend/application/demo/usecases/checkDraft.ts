import { parseTags } from "@/app/(anon)/chatrooms/[id]/components/ParseTags";
import type { DemoChat, DraftChat } from "@/backend/domain/entities/DemoChat";
import type { Persona } from "@/config/demo";

const MAX_LENGTH = 200;
const LINK = /https?:|www\.|\.(com|kr|net|org)\b/i;

const getNumbers = (text: string): string[] =>
  (text.match(/\d[\d,.:]*/g) ?? []).map((number) =>
    number.replace(/[,.:]+$/, "").replaceAll(",", "")
  );

/**
 * AI가 쓴 글에서 저장할 글만 고르고, 한 시간 안에 차례로 보이게 시각을 정한다.
 * 모르는 사람, 링크, known에 없는 숫자가 든 글은 뺀다. 뺀 글에 단 답글도 함께 뺀다.
 */
export function checkDraft(
  draft: readonly DraftChat[],
  personas: readonly Persona[],
  known: string,
  start: Date,
  spanMs: number
): DemoChat[] {
  const knownNumbers = new Set(getNumbers(known));
  const authors = new Map(personas.map(({ id, nickname }) => [nickname, id]));
  /** 초안에서의 자리 → 저장할 글에서의 자리 */
  const positions = new Map<number, number>();
  const chats: DemoChat[] = [];

  draft.forEach(({ nickname, content: raw, replyTo }, index) => {
    const author = authors.get(nickname);
    const content = raw.trim();
    if (!author || !content || content.length > MAX_LENGTH) return;
    if (LINK.test(content)) return;
    if (getNumbers(content).some((number) => !knownNumbers.has(number))) return;

    const position = replyTo === null ? null : positions.get(replyTo);
    if (position === undefined) return;

    positions.set(index, chats.length);
    chats.push({
      author,
      content,
      sent_at: "",
      reply_to: position,
      tags: [...new Set(parseTags(content))],
    });
  });

  // 같은 간격으로 오면 기계처럼 보이므로 자기 칸 안에서 조금씩 흔든다.
  const step = spanMs / Math.max(1, chats.length);
  return chats.map((chat, index) => ({
    ...chat,
    sent_at: new Date(
      start.getTime() + step * (index + Math.random() * 0.8)
    ).toISOString(),
  }));
}
