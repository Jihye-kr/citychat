"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";
import TabPage from "@/app/components/layout/TabPage";
import Button, { ButtonLink } from "@/app/components/ui/Button";
import Chip from "@/app/components/ui/Chip";
import Spinner from "@/app/components/ui/Spinner";
import { useGetCurrentUserChats } from "@/app/hooks/useGetCurrentUserChats";
import { AREAS, TRIAL_ROOM } from "@/config/areas";
import { formatTimeAgo } from "./formatTimeAgo";
import styles from "./page.module.css";

const ROOMS = [...AREAS, TRIAL_ROOM];

export default function MyChatsPage() {
  const [roomId, setRoomId] = useState<number>();
  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useGetCurrentUserChats(10, roomId);
  const { ref: endRef, inView } = useInView({ rootMargin: "100px" });

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const chats = data?.items ?? [];

  return (
    <TabPage>
      <h1 className={styles.title}>내가 쓴 글</h1>
      <div className={styles.filters}>
        <Chip
          selected={roomId === undefined}
          onClick={() => setRoomId(undefined)}
        >
          전체
        </Chip>
        {ROOMS.map((room) => (
          <Chip
            key={room.roomId}
            selected={roomId === room.roomId}
            onClick={() => setRoomId(room.roomId)}
          >
            {room.name}
          </Chip>
        ))}
      </div>

      {isLoading ? (
        <Spinner label="내가 쓴 글을 불러오고 있어요" />
      ) : isError ? (
        <div className={styles.empty}>
          <h2>글을 불러오지 못했어요</h2>
          <p>인터넷을 확인하고 다시 시도해 주세요.</p>
          <Button variant="line" icon="retry" onClick={() => refetch()}>
            다시 시도
          </Button>
        </div>
      ) : chats.length === 0 ? (
        <div className={styles.empty}>
          <h2>아직 쓴 글이 없어요</h2>
          <p>방에서 쓴 글이 여기에 모여요. 누르면 원래 대화로 돌아가요.</p>
          <ButtonLink
            variant="line"
            href={roomId === undefined ? "/" : `/chatrooms/${roomId}`}
          >
            {roomId === undefined ? "구역 보기" : "대화 보기"}
          </ButtonLink>
        </div>
      ) : (
        <ul className={styles.list}>
          {chats.map((chat) => (
            <li key={chat.id}>
              <Link
                href={`/chatrooms/${chat.chatRoomId}?chatId=${chat.id}`}
                className={styles.item}
              >
                <span className={styles.meta}>
                  <strong>{getRoomName(chat.chatRoomId)}</strong>
                  {formatTimeAgo(chat.sentAt)}
                </span>
                {chat.content}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {hasNextPage && (
        <div ref={endRef}>
          <Spinner label="글을 더 불러오고 있어요" />
        </div>
      )}
    </TabPage>
  );
}

function getRoomName(roomId: number): string {
  return ROOMS.find((room) => room.roomId === roomId)?.name ?? "지난 도시 방";
}
