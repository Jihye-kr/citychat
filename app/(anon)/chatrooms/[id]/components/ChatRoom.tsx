"use client";

import io, { Socket } from "socket.io-client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Message, pMessage, RejectedMessage } from "../types";
import styles from "../page.module.css";
import ChatLog from "./ChatLog";
import ChatInput from "./ChatInput";
import ChatRoomHeader from "./ChatRoomHeader";
import EmptyRoom from "./EmptyRoom";
import NoResults from "./NoResults";
import RejectedNotice from "./RejectedNotice";
import RoomSidebar from "./RoomSidebar";
import SearchNav from "./SearchNav";
import TopTagList from "@/app/components/TopTagList";
import Lines from "@/app/components/ui/Lines";
import { useCurrentUser } from "@/app/components/session/SessionProvider";
import { useHiddenUsers } from "@/app/hooks/useHiddenUsers";
import { useRoomAccess } from "@/app/hooks/useRoomAccess";
import { useDraftStore } from "@/app/stores/useDraftStore";
import ReadOnlyNotice from "@/app/components/area/ReadOnlyNotice";
import { TRIAL_ROOM } from "@/config/areas";
import { toDemoRoomId } from "@/config/demo";

/** 시연용 톡방에 새로 보일 글이 있는지 확인하는 간격 */
const DEMO_REFRESH_MS = 15_000;
const NO_RESULTS: number[] = [];
const NO_MESSAGES: Message[] = [];

interface ChatRoomProps {
  roomId: string;
  /** 서버가 화면과 함께 보낸 최근 글. 가져오지 못했으면 null */
  initialMessages: Message[] | null;
}

export default function ChatRoom({ roomId, initialMessages }: ChatRoomProps) {
  const socketRef = useRef<Socket | null>(null);

  const user = useCurrentUser();
  const isDemo = user?.isDemoGuest === true;
  const [messages, setMessages] = useState<Message[]>(initialMessages ?? []);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [isLoaded, setIsLoaded] = useState(initialMessages !== null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [searchResultIds, setSearchResultIds] = useState<number[] | null>(null);
  const [currentSearchIndex, setCurrentSearchIndex] = useState(0);
  const { access, expiresAt, refresh } = useRoomAccess(Number(roomId));
  const restoreDraft = useDraftStore((state) => state.restoreDraft);
  const [rejectedRoomId, setRejectedRoomId] = useState<string | null>(null);
  const lastSentReply = useRef<Message | null>(null);

  // 숨긴 사람의 글도 messages에는 남겨 두고 화면에서만 뺀다.
  const { data: hiddenUsers, isLoading: isHiddenLoading } = useHiddenUsers();
  const visibleMessages = useMemo(() => {
    const hiddenIds = new Set(hiddenUsers?.map(({ id }) => id));
    return messages.filter(
      ({ senderId }) => senderId === undefined || !hiddenIds.has(senderId)
    );
  }, [messages, hiddenUsers]);

  // 채팅방의 기록(log) 불러오기. 처음 받은 글보다 앞선 글과 그 사이에 올라온 글을 채운다.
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

  // 매시간 더하는 시연용 대화는 채팅 서버를 거치지 않으므로, 때가 된 글을 가져와 더한다.
  useEffect(() => {
    if (!isDemo) return;
    let isCurrent = true;
    const timer = setInterval(async () => {
      const res = await fetch(`/api/chat/logs?roomId=${roomId}&days=1`).catch(
        () => null
      );
      if (!res?.ok) return;
      const latest: Message[] = await res.json();
      if (!isCurrent) return;
      setMessages((prev) => {
        const ids = new Set(prev.map(({ id }) => id));
        const added = latest.filter(({ id }) => !ids.has(id));
        return added.length > 0 ? [...prev, ...added] : prev;
      });
    }, DEMO_REFRESH_MS);
    return () => {
      isCurrent = false;
      clearInterval(timer);
    };
  }, [roomId, isDemo]);

  // 채팅 수신
  useEffect(() => {
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_SERVER_URL!, {
      query: { roomId: isDemo ? toDemoRoomId(Number(roomId)) : roomId },
    });
    socketRef.current = socket;
    socket.on("receiveMessage", (msg: pMessage) => {
      const mappedMsg: Message = {
        ...msg,
        sentAt: msg.sent_at,
      };
      setMessages((prev) =>
        // 시연용 톡방에서는 먼저 가져온 글이 뒤늦게 또 올 수 있다.
        isDemo && prev.some(({ id }) => id === mappedMsg.id)
          ? prev
          : [...prev, mappedMsg]
      );
    });
    socket.on("messageRejected", ({ content, replyToId }: RejectedMessage) => {
      restoreDraft(roomId, content);
      setRejectedRoomId(roomId);
      if (replyToId !== null && lastSentReply.current?.id === replyToId) {
        setReplyTo(lastSentReply.current);
      }
    });
    return () => {
      socket.disconnect();
    };
  }, [roomId, isDemo, restoreDraft]);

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
    lastSentReply.current = replyTo ?? null;
    setRejectedRoomId(null);
    socketRef.current?.emit("sendMessage", message);
  };

  const isSearching = searchResultIds !== null;

  const startSearch = (keyword: string, ids: number[]) => {
    setSearchKeyword(keyword);
    // 화면에서 뺀 글은 검색 결과에서도 뺀다.
    const visible = new Set(visibleMessages);
    const excludedIds = new Set(
      messages.filter((msg) => !visible.has(msg)).map(({ id }) => id)
    );
    setSearchResultIds(ids.filter((id) => !excludedIds.has(id)));
    setCurrentSearchIndex(0);
    setReplyTo(null);
  };

  const endSearch = () => {
    setIsSearchOpen(false);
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
          isSearchOpen={isSearchOpen}
          onSearchOpen={() => {
            setIsSearchOpen(true);
            setIsAsking(false);
          }}
          onSearch={startSearch}
          onSearchClose={endSearch}
        />
        {isDemo && (
          <p className={styles.banner}>
            <Lines>
              시연용 톡방이에요. 대화는 동네 소식을 바탕으로 만들었고, 내가 쓴 글은 하루 뒤 지워져요.
            </Lines>
          </p>
        )}
        {user && !isDemo && Number(roomId) === TRIAL_ROOM.roomId && (
          <p className={styles.banner}>
            <Lines>
              어디서든 글과 답글을 써 볼 수 있어요. 실제 동네 소식은 아니에요.
            </Lines>
          </p>
        )}
        <TopTagList
          roomId={Number(roomId)}
          selectedKeyword={searchKeyword}
          onSelect={startSearch}
          onClear={endSearch}
        />
        {isLoaded && visibleMessages.length === 0 ? (
          <EmptyRoom roomId={Number(roomId)} canWrite={access === "write"} />
        ) : searchResultIds?.length === 0 ? (
          <NoResults
            keyword={searchKeyword}
            onAsk={
              access === "write"
                ? () => {
                  endSearch();
                  setIsAsking(true);
                }
                : undefined
            }
          />
        ) : (
          <ChatLog
            messages={isHiddenLoading ? NO_MESSAGES : visibleMessages}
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
            <>
              {rejectedRoomId === roomId && <RejectedNotice />}
              <ChatInput
                key={roomId}
                roomId={roomId}
                onSend={handleSend}
                autoFocus={isAsking}
                replyTo={replyTo}
                onCancelReply={() => setReplyTo(null)}
              />
            </>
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
