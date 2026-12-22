import { SupabaseClient } from "@supabase/supabase-js";
import { ChatLogRepository } from "@/backend/domain/repositories/ChatLogRepository";
import { Chat } from "@/backend/domain/entities/Chat";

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
    const since = new Date(
      Date.now() - days * 24 * 60 * 60 * 1000
    ).toISOString();

    const { data, error } = await this.supabase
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
      .order("sent_at", { ascending: true })
      .range(0, 499);

    if (error || !data) {
      console.error("❌ Supabase error in getRecentMessages:", error?.message);
      return [];
    }
    console.log("길이", data.length);
    return this.mapRowsToMessages(data as unknown as ChatRow[]);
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

