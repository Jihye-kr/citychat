/** 방 안에서 검색어가 든 메시지의 id를 찾는다. 실패하면 예외를 던진다. */
export async function searchMessages(
  roomId: number,
  keyword: string
): Promise<number[]> {
  const params = new URLSearchParams({ keyword, roomId: String(roomId) });
  const res = await fetch(`/api/chat/search?${params}`);
  if (!res.ok) throw new Error("검색에 실패했습니다.");

  const messages: { id: number }[] = await res.json();
  return messages.map(({ id }) => id);
}
