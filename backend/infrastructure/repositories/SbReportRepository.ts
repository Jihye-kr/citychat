import { SupabaseClient } from "@supabase/supabase-js";
import type { ReportedChat } from "@/backend/domain/entities/ReportedChat";
import { ReportRepository } from "@/backend/domain/repositories/ReportRepository";
import type { ReportStatus } from "@/config/reports";

interface ReportedChatRow {
  chat_id: number;
  chat_room_id: number;
  content: string;
  sent_at: string;
  sender_nickname: string | null;
  report_count: number;
  status: ReportStatus;
}

export class SbReportRepository implements ReportRepository {
  constructor(private supabase: SupabaseClient) {}

  async report(chatId: number, reporterId: number): Promise<boolean> {
    const { data, error } = await this.supabase.rpc("report_chat", {
      p_chat_id: chatId,
      p_reporter_id: reporterId,
    });
    if (error) throw error;
    return data;
  }

  async getReportedChats(
    isOpen: boolean,
    limit: number
  ): Promise<ReportedChat[]> {
    const { data, error } = await this.supabase.rpc("get_reported_chats", {
      p_is_open: isOpen,
      p_limit: limit,
    });
    if (error) throw error;
    return (data as ReportedChatRow[]).map((row) => ({
      chatId: row.chat_id,
      chatRoomId: row.chat_room_id,
      content: row.content,
      sentAt: row.sent_at,
      senderNickname: row.sender_nickname,
      reportCount: row.report_count,
      status: row.status,
    }));
  }

  async setStatus(
    chatId: number,
    adminId: number,
    status: ReportStatus
  ): Promise<boolean> {
    const { data, error } = await this.supabase.rpc(
      "set_reported_chat_status",
      { p_chat_id: chatId, p_admin_id: adminId, p_status: status }
    );
    if (error) throw error;
    return data;
  }
}
