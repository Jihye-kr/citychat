"use client";

import type { FormEvent, KeyboardEvent } from "react";
import Icon from "@/app/components/ui/Icon";
import IconButton from "@/app/components/ui/IconButton";
import { useDraftStore } from "@/app/stores/useDraftStore";
import { TRIAL_ROOM } from "@/config/areas";
import { ChatInputProps } from "../types";
import { parseTags } from "./ParseTags";
import styles from "./ChatInput.module.css";

const MAX_LENGTH = 2000;
/** 남은 글자가 이보다 적으면 몇 글자를 썼는지 보여준다. */
const COUNT_FROM = 200;

export default function ChatInput({
  roomId,
  onSend,
  replyTo,
  onCancelReply,
  autoFocus,
}: ChatInputProps) {
  const input = useDraftStore((state) => state.drafts[roomId] ?? "");
  const setDraft = useDraftStore((state) => state.setDraft);
  const updateInput = (value: string) => setDraft(roomId, value);

  const remaining = MAX_LENGTH - input.length;

  const placeholder =
    Number(roomId) === TRIAL_ROOM.roomId
      ? "아무 말이나 써 보세요"
      : "지금 무슨 일 있어요?";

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
          autoFocus={autoFocus}
          maxLength={MAX_LENGTH}
          aria-label="메시지"
          placeholder={replyTo ? "답글 쓰기" : placeholder}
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
      {remaining <= COUNT_FROM && (
        <p role="status" className={styles.count}>
          {input.length.toLocaleString()} / {MAX_LENGTH.toLocaleString()}자
        </p>
      )}
    </form>
  );
}
