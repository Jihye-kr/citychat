"use client";

import { useParams } from "next/navigation";
import io, { Socket } from "socket.io-client";
import { useEffect, useRef, useState } from "react";
import { Message, pMessage } from "./types";
import styles from "./page.module.css";
import ChatLog from "./components/ChatLog";
import ChatInput from "./components/ChatInput";
import ChatRoomHeader from "./components/ChatRoomHeader";
import EmptyRoom from "./components/EmptyRoom";
import RoomSidebar from "./components/RoomSidebar";
import SearchNav from "./components/SearchNav";
import TopTagList from "@/app/components/TopTagList";
import Icon from "@/app/components/ui/Icon";
import { useUserStore } from "@/app/stores/useUserStore";
import { useRoomAccess } from "@/app/hooks/useRoomAccess";
import ReadOnlyNotice from "@/app/components/area/ReadOnlyNotice";
import { getAreaByRoomId, TRIAL_ROOM } from "@/config/areas";

const NO_RESULTS: number[] = [];

export default function ChatRoom() {
  const params = useParams();
  const roomId = params.id as string;
  const socketRef = useRef<Socket | null>(null);

  const user = useUserStore((state) => state.user);
  const [messages, setMessages] = useState<Message[]>([]);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [searchResultIds, setSearchResultIds] = useState<number[] | null>(null);
  const [currentSearchIndex, setCurrentSearchIndex] = useState(0);
  const { access, expiresAt, refresh } = useRoomAccess(Number(roomId));

  // 채팅방의 기록(log) 불러오기
  useEffect(() => {
    const fetchInitialMessages = async () => {
      const res = await fetch(`/api/chat/logs?roomId=${roomId}&days=30`, {
        method: "GET",
        credentials: "include",
      });
      const data: Message[] = await res.json();
      setMessages(data);
      setIsLoaded(true);
    };
    fetchInitialMessages();
  }, [roomId]);

  // 채팅 수신
  useEffect(() => {
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_SERVER_URL!, {
      query: { roomId },
    });
    socketRef.current = socket;
    socket.on("receiveMessage", (msg: pMessage) => {
      const mappedMsg: Message = {
        ...msg,
        sentAt: msg.sent_at,
      };
      setMessages((prev) => [...prev, mappedMsg]);
    });
    return () => {
      socket.disconnect();
    };
  }, [roomId]);

  // 채팅 송신
  const handleSend = (
    content: string,
    tags: string[],
    replyTo?: Message | null
  ) => {
    const message: Message = {
      content,
      tags,
      sender: user?.nickname ?? "",
      senderId: user?.id,
      replyToId: replyTo?.id ?? null,
    };
    socketRef.current?.emit("sendMessage", message);
  };

  const isSearching = searchResultIds !== null;
  const area = getAreaByRoomId(Number(roomId));

  const startSearch = (keyword: string, ids: number[]) => {
    setSearchKeyword(keyword);
    setSearchResultIds(ids);
    setCurrentSearchIndex(0);
    setReplyTo(null);
  };

  const endSearch = () => {
    setSearchKeyword("");
    setSearchResultIds(null);
    setCurrentSearchIndex(0);
  };

  const moveSearch = (step: 1 | -1) => {
    const count = searchResultIds?.length ?? 0;
    setCurrentSearchIndex((prev) => (prev + step + count) % count);
  };

  return (
    <div className={styles.layout}>
      <RoomSidebar roomId={Number(roomId)} />
      <main className={styles.room}>
        <ChatRoomHeader
          roomId={Number(roomId)}
          access={access}
          expiresAt={expiresAt}
          onSearch={startSearch}
          onSearchClose={endSearch}
        />
        {access === "write" && Number(roomId) === TRIAL_ROOM.roomId && (
          <p className={styles.banner}>
            <Icon name="chat" size={18} />
            어디서든 보내기와 답글을 써 볼 수 있어요.
          </p>
        )}
        <TopTagList
          roomId={Number(roomId)}
          selectedKeyword={searchKeyword}
          onSelect={startSearch}
          onClear={endSearch}
        />
        {isLoaded && messages.length === 0 ? (
          <EmptyRoom areaId={area?.id} />
        ) : (
          <ChatLog
            messages={messages}
            onReply={setReplyTo}
            canReply={access === "write"}
            currentUserId={user?.id ?? null}
            searchKeyword={searchKeyword}
            searchResultIds={searchResultIds ?? NO_RESULTS}
            currentIndex={currentSearchIndex}
          />
        )}
        <footer className={styles.footer}>
          {isSearching ? (
            <SearchNav
              count={searchResultIds.length}
              currentIndex={currentSearchIndex}
              onMove={moveSearch}
              onClose={endSearch}
            />
          ) : access === "write" ? (
            <ChatInput
              key={roomId}
              roomId={roomId}
              onSend={handleSend}
              replyTo={replyTo}
              onCancelReply={() => setReplyTo(null)}
            />
          ) : access === "read" ? (
            <ReadOnlyNotice
              key={expiresAt}
              roomId={Number(roomId)}
              isExpired={expiresAt !== null}
              onEntered={refresh}
            />
          ) : null}
        </footer>
      </main>
    </div>
  );
}
