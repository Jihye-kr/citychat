import { getRoomFriend } from "@/app/components/area/rooms";
import Avatar from "@/app/components/friends/Avatar";
import Button from "@/app/components/ui/Button";
import { useSetReportStatus } from "@/app/hooks/useReportedChats";
import type { ReportedChat } from "@/backend/domain/entities/ReportedChat";
import { getRoomName } from "@/config/areas";
import { fromDemoRoomId, isDemoRoomId } from "@/config/demo";
import type { ReportStatus } from "@/config/reports";
import styles from "./ReportedChatItem.module.css";

export default function ReportedChatItem({ chat }: { chat: ReportedChat }) {
  const { mutate, isPending } = useSetReportStatus();
  const { friend, mood } = getRoomFriend(chat.chatRoomId);
  const setStatus = (status: ReportStatus) =>
    mutate({ chatId: chat.chatId, status });

  return (
    <li className={styles.item}>
      <div className={styles.meta}>
        <strong>{getRoomName(fromDemoRoomId(chat.chatRoomId))}
          {isDemoRoomId(chat.chatRoomId) && " (시연)"}</strong>
        <time dateTime={chat.sentAt}>{formatSentAt(chat.sentAt)}</time>
        <span className={styles.count}>신고 {chat.reportCount}번</span>
      </div>
      <div className={styles.message}>
        <Avatar look={{ id: friend, mood }} />
        <div>
          <p className={styles.sender}>
            {chat.senderNickname ?? "탈퇴한 사용자"}
          </p>
          <p className={styles.content}>{chat.content}</p>
        </div>
      </div>
      <div className={styles.actions}>
        {chat.status === "open" ? (
          <>
            <Button
              variant="line"
              disabled={isPending}
              onClick={() => setStatus("dismissed")}
            >
              문제없음
            </Button>
            <Button
              icon="hide"
              disabled={isPending}
              onClick={() => setStatus("hidden")}
            >
              글 가리기
            </Button>
          </>
        ) : chat.status === "hidden" ? (
          <>
            <span className={styles.result}>가린 글</span>
            <Button
              variant="line"
              disabled={isPending}
              onClick={() => setStatus("dismissed")}
            >
              다시 보이기
            </Button>
          </>
        ) : (
          <>
            <span className={styles.result}>문제없음</span>
            <Button
              variant="line"
              disabled={isPending}
              onClick={() => setStatus("open")}
            >
              다시 확인하기
            </Button>
          </>
        )}
      </div>
    </li>
  );
}

function formatSentAt(sentAt: string): string {
  return new Date(sentAt).toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hourCycle: "h23",
  });
}
