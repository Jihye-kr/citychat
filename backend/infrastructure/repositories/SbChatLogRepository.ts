import { SupabaseClient } from "@supabase/supabase-js";
import { ChatLogRepository } from "@/backend/domain/repositories/ChatLogRepository";
import { Chat } from "@/backend/domain/entities/Chat";
import { isDemoRoomId } from "@/config/demo";

interface ChatRow {
  id: number;
  content: string;
  content_type: "text" | "image";
  chat_room_id: number;
  user_id: number;
  sent_at: string;
  parent_chat_id?: number | null;
  deleted_flag: boolean;
  users?: { nickname: string | null }; // 탈퇴하면 null
}

export class SbChatLogRepository implements ChatLogRepository {
  constructor(private supabase: SupabaseClient) {}

  async getRecentMessages(chatRoomId: number, days: number): Promise<Chat[]> {
    // 시연용 대화는 한 시간 동안 나눠 보이도록 보낸 시각이 조금 뒤인 글이 있다.
    const until = isDemoRoomId(chatRoomId) ? new Date().toISOString() : null;
    const since = new Date(
      Date.now() - days * 24 * 60 * 60 * 1000
    ).toISOString();

    const query = this.supabase
      .from("chats")
      .select(
        `
        id,
        content,
        content_type,
        chat_room_id,
        user_id,
        sent_at,
        parent_chat_id,
        deleted_flag,
        users(
          nickname
        )
      `
      )
      .eq("chat_room_id", chatRoomId)
      .gte("sent_at", since)
      // 글이 많으면 최근 글을 남긴다.
      .order("sent_at", { ascending: false })
      .limit(500);
    const { data, error } = await (until ? query.lte("sent_at", until) : query);

    if (error || !data) {
      console.error("❌ Supabase error in getRecentMessages:", error?.message);
      return [];
    }
    return this.mapRowsToMessages(data as unknown as ChatRow[]).reverse();
  }

  private mapRowsToMessages(rows: ChatRow[]): Chat[] {
    return rows.map((row) => ({
      id: row.id,
      // 가린 글은 자리만 남기고 내용은 서버 밖으로 보내지 않는다.
      content: row.deleted_flag ? "" : row.content,
      contentType: row.content_type,
      chatRoomId: row.chat_room_id,
      senderId: row.user_id,
      senderNickname: row.users?.nickname ?? "탈퇴한 사용자",
      sentAt: row.sent_at,
      parentChatId: row.parent_chat_id ?? undefined,
      deletedFlag: row.deleted_flag,
    }));
  }
}

