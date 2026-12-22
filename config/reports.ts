/** open: 처리 전, hidden: 글을 가림, dismissed: 문제없음 */
export const REPORT_STATUSES = ["open", "hidden", "dismissed"] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

/** 운영자 화면에 한 번에 보여주는 글의 수 */
export const REPORTED_CHATS_LIMIT = 50;
