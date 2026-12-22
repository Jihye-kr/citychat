"use client";

import { useSearchParams } from "next/navigation";
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { ChatLogProps } from "../types";
import { AdaptChatFromSupabase } from "./AdaptChatFromSupabase";
import ChatMessage from "./ChatMessage";
import styles from "./ChatLog.module.css";

export default function ChatLog({
  messages: incomingMessages,
  onReply,
  canReply,
  currentUserId,
  searchKeyword,
  searchResultIds,
  currentIndex,
}: ChatLogProps) {
  const messages = useMemo(
    () => incomingMessages.map(AdaptChatFromSupabase),
    [incomingMessages]
  );
  const messagesById = useMemo(
    () => new Map(messages.map((msg) => [msg.id, msg])),
    [messages]
  );
  const listRef = useRef<HTMLDivElement>(null);
  const messageRefs = useRef(new Map<number, HTMLLIElement>());

  // "내가 쓴 글"에서 넘어오면 그 글을 보여준다.
  const targetChatId = Number(useSearchParams().get("chatId")) || null;
  // 검색 결과는 최신순으로 오므로 화면 순서에 맞게 뒤에서부터 센다.
  const currentResultId = searchResultIds.at(-1 - currentIndex) ?? null;

  // 처음에는 CSS가 맨 아래를 보여준다. 새 메시지가 오면 맨 아래로 내린다. 검색하는 동안에는 자리를 지킨다.
  const isSearching = useRef(false);
  isSearching.current = searchKeyword !== "";
  useLayoutEffect(() => {
    if (isSearching.current) return;
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages]);

  useLayoutEffect(() => {
    if (targetChatId === null) return;
    messageRefs.current.get(targetChatId)?.scrollIntoView({ block: "center" });
  }, [messages, targetChatId]);

  useEffect(() => {
    if (currentResultId === null) return;
    messageRefs.current
      .get(currentResultId)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [currentResultId]);

  return (
    <div ref={listRef} className={styles.scroller}>
      <ul className={styles.list}>
        {messages.map((msg, index) => {
          const day = formatDay(msg.sentAt);
          const previousDay = formatDay(messages[index - 1]?.sentAt);

          return (
            <Fragment key={msg.id ?? `new-${index}`}>
              {day && day !== previousDay && (
                <li className={styles.day}>{day}</li>
              )}
              <li
                ref={(element) => {
                  if (msg.id === undefined || !element) return;
                  const id = Number(msg.id);
                  messageRefs.current.set(id, element);
                  return () => {
                    messageRefs.current.delete(id);
                  };
                }}
              >
                <ChatMessage
                  msg={msg}
                  repliedTo={
                    msg.replyToId == null
                      ? undefined
                      : messagesById.get(msg.replyToId)
                  }
                  isMine={currentUserId !== null && msg.senderId === currentUserId}
                  isCurrentResult={msg.id === (currentResultId ?? targetChatId)}
                  searchKeyword={searchKeyword}
                  canReply={canReply}
                  canTranslate={currentUserId !== null}
                  canReport={
                    currentUserId !== null && msg.senderId !== currentUserId
                  }
                  onReply={onReply}
                />
              </li>
            </Fragment>
          );
        })}
      </ul>
    </div>
  );
}

function formatDay(sentAt?: string): string | null {
  if (!sentAt) return null;
  return new Date(sentAt).toLocaleDateString("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "long",
    day: "numeric",
    weekday: "long",
  });
}
