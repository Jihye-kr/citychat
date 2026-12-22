"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";
import { getRoomFriend, ROOMS } from "@/app/components/area/rooms";
import Avatar from "@/app/components/friends/Avatar";
import Stage from "@/app/components/friends/Stage";
import TabPage from "@/app/components/layout/TabPage";
import Button, { ButtonLink } from "@/app/components/ui/Button";
import Chip from "@/app/components/ui/Chip";
import Hero from "@/app/components/ui/Hero";
import Lines from "@/app/components/ui/Lines";
import Spinner from "@/app/components/ui/Spinner";
import { useGetCurrentUserChats } from "@/app/hooks/useGetCurrentUserChats";
import { getRoomName } from "@/config/areas";
import { MY_CHATS_LIMIT } from "@/config/queryKeys";
import { formatSentAt } from "../formatSentAt";
import styles from "../page.module.css";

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
  } = useGetCurrentUserChats(MY_CHATS_LIMIT, roomId);
  const { ref: endRef, inView } = useInView({ rootMargin: "100px" });

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const chats = data?.items ?? [];
  const isEmpty = !isLoading && !isError && chats.length === 0;

  return (
    <TabPage
      backdrop={isEmpty && <Stage friend="myeongdong-euljiro" mood="side" />}
    >
      <Hero title="내가 쓴 글" />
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
      ) : isEmpty ? (
        <div className={styles.empty}>
          <h2>아직 올린 소식이 없어요</h2>
          <p>
            <Lines>
              톡방에 쓴 글이 여기에 모여요. 누르면 그 대화로 돌아가요.
            </Lines>
          </p>
          <ButtonLink
            href={roomId === undefined ? "/" : `/chatrooms/${roomId}`}
          >
            톡방 보기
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
                <RoomAvatar roomId={chat.chatRoomId} />
                <span className={styles.text}>
                  <span className={styles.content}>{chat.content}</span>
                  <span className={styles.meta}>
                    {getRoomName(chat.chatRoomId)} · {formatSentAt(chat.sentAt)}
                  </span>
                </span>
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

function RoomAvatar({ roomId }: { roomId: number }) {
  const { friend, mood } = getRoomFriend(roomId);
  return <Avatar look={{ id: friend, mood }} size={54} />;
}
