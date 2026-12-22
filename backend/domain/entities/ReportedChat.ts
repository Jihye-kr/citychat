import type { ReportStatus } from "@/config/reports";

export interface ReportedChat {
  chatId: number;
  chatRoomId: number;
  content: string;
  sentAt: string;
  /** 탈퇴한 사람이면 null */
  senderNickname: string | null;
  reportCount: number;
  status: ReportStatus;
}
