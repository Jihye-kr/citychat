import type { ReportedChat } from "@/backend/domain/entities/ReportedChat";
import type { ReportStatus } from "@/config/reports";

export interface ReportRepository {
  /** 신고할 수 없는 글이면 false */
  report(chatId: number, reporterId: number): Promise<boolean>;
  /** isOpen이 true면 확인할 글, false면 처리한 글 */
  getReportedChats(isOpen: boolean, limit: number): Promise<ReportedChat[]>;
  /** 신고된 글이 아니면 false */
  setStatus(
    chatId: number,
    adminId: number,
    status: ReportStatus
  ): Promise<boolean>;
}
