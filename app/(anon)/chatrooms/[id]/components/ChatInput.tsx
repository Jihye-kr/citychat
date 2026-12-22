"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import Icon from "@/app/components/ui/Icon";
import IconButton from "@/app/components/ui/IconButton";
import { ChatInputProps } from "../types";
import { parseTags } from "./ParseTags";
import styles from "./ChatInput.module.css";

// 입장권이 끝나 입력창이 사라져도 쓰던 글이 남도록 컴포넌트 밖에 둔다.
const drafts = new Map<string, string>();

export default function ChatInput({
  roomId,
  onSend,
  replyTo,
  onCancelReply,
}: ChatInputProps) {
  const [input, setInput] = useState(() => drafts.get(roomId) ?? "");

  const updateInput = (value: string) => {
    drafts.set(roomId, value);
    setInput(value);
  };

  const send = () => {
    if (!input.trim()) return;
    onSend(input, parseTags(input), replyTo);
    updateInput("");
    if (replyTo) onCancelReply();
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    send();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // 한글 조합 중에 누른 Enter는 글자를 확정하는 것이라 보내지 않는다.
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      send();
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      {replyTo && (
        <div className={styles.reply}>
          <Icon name="reply" size={18} />
          <div className={styles.replyText}>
            <p className={styles.replyName}>
              {replyTo.senderNickname ?? replyTo.sender}에게 답글
            </p>
            <p className={styles.replyContent}>{replyTo.content}</p>
          </div>
          <IconButton icon="close" label="답글 취소" onClick={onCancelReply} />
        </div>
      )}
      <div className={styles.row}>
        <textarea
          rows={1}
          maxLength={2000}
          aria-label="메시지"
          placeholder={replyTo ? "답글 쓰기" : "메시지 쓰기"}
          value={input}
          onChange={(event) => updateInput(event.target.value)}
          onKeyDown={handleKeyDown}
          className={styles.textarea}
        />
        <IconButton
          type="submit"
          icon="send"
          label="보내기"
          disabled={!input.trim()}
        />
      </div>
    </form>
  );
}
