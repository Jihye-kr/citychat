"use client";

import { useState } from "react";
import TabPage from "@/app/components/layout/TabPage";
import Button, { ButtonLink } from "@/app/components/ui/Button";
import Chip from "@/app/components/ui/Chip";
import Spinner from "@/app/components/ui/Spinner";
import { useReportedChats } from "@/app/hooks/useReportedChats";
import { useUserStore } from "@/app/stores/useUserStore";
import ReportedChatItem from "./components/ReportedChatItem";
import styles from "./page.module.css";

export default function AdminPage() {
  const user = useUserStore((state) => state.user);

  // 로그인하지 않았으면 AuthGuard가 로그인 화면으로 보낸다.
  if (!user) return null;

  return (
    <TabPage>
      <h1 className={styles.title}>신고 확인</h1>
      <ReportedChats />
    </TabPage>
  );
}

// 운영자인지는 서버가 확인하고, 아니면 null을 돌려준다.
function ReportedChats() {
  const [isHandled, setIsHandled] = useState(false);
  const { data: chats, isLoading, isError, refetch } =
    useReportedChats(isHandled);

  if (chats === null) {
    return (
      <div className={styles.empty}>
        <h2>운영자만 볼 수 있어요</h2>
        <ButtonLink variant="line" href="/">
          홈으로 가기
        </ButtonLink>
      </div>
    );
  }

  return (
    <>
      <div className={styles.filters}>
        <Chip selected={!isHandled} onClick={() => setIsHandled(false)}>
          확인할 글
        </Chip>
        <Chip selected={isHandled} onClick={() => setIsHandled(true)}>
          처리한 글
        </Chip>
      </div>

      {isLoading ? (
        <Spinner label="신고를 불러오고 있어요" />
      ) : isError || !chats ? (
        <div className={styles.empty}>
          <h2>신고를 불러오지 못했어요</h2>
          <p>인터넷을 확인하고 다시 시도해 주세요.</p>
          <Button variant="line" icon="retry" onClick={() => refetch()}>
            다시 시도
          </Button>
        </div>
      ) : chats.length > 0 ? (
        <ul>
          {chats.map((chat) => (
            <ReportedChatItem key={chat.chatId} chat={chat} />
          ))}
        </ul>
      ) : isHandled ? (
        <div className={styles.empty}>
          <h2>처리한 글이 없어요</h2>
        </div>
      ) : (
        <div className={styles.empty}>
          <h2>확인할 글이 없어요</h2>
          <p>새 신고가 들어오면 여기에 쌓여요.</p>
        </div>
      )}
    </>
  );
}
