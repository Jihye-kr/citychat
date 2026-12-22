"use client";

import { useState } from "react";
import Avatar, { getAvatarLook } from "@/app/components/friends/Avatar";
import Icon from "@/app/components/ui/Icon";
import { useToastStore } from "@/app/stores/useToastStore";
import type { TargetLang } from "@/config/translation";
import { Message } from "../types";
import HideUserDialog from "./HideUserDialog";
import MessageMenu from "./MessageMenu";
import MessageText from "./MessageText";
import ReportDialog from "./ReportDialog";
import { useFold } from "./useFold";
import styles from "./ChatMessage.module.css";

interface ChatMessageProps {
  msg: Message;
  repliedTo?: Message;
  isMine: boolean;
  isCurrentResult: boolean;
  searchKeyword: string;
  canReply: boolean;
  canTranslate: boolean;
  /** 신고하거나 숨길 수 있는지. 내 글이면 false */
  canReport: boolean;
  onReply: (msg: Message) => void;
}

const HANGUL = /[ㄱ-ㅎㅏ-ㅣ가-힣]/;
const HIDDEN_TEXT = "운영자가 가린 글이에요";
const LETTER = /\p{L}/u;

export default function ChatMessage({
  msg,
  repliedTo,
  isMine,
  isCurrentResult,
  searchKeyword,
  canReply,
  canTranslate,
  canReport,
  onReply,
}: ChatMessageProps) {
  const [translated, setTranslated] = useState<string | null>(null);
  const [isTranslationShown, setIsTranslationShown] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  // 찾은 글은 어디가 맞는지 보이도록 펼친다.
  const isUnfolded = isOpen || isCurrentResult;
  const { bubbleRef, textRef } = useFold(isUnfolded);
  const [openDialog, setOpenDialog] = useState<"report" | "hide" | null>(null);
  const showToast = useToastStore((state) => state.show);

  const isForeign = LETTER.test(msg.content) && !HANGUL.test(msg.content);
  const sender = msg.senderNickname ?? msg.sender;

  const toggleTranslation = async () => {
    if (isTranslationShown) return setIsTranslationShown(false);
    if (translated === null) {
      try {
        setTranslated(await translate(msg.id, isForeign ? "ko" : "en"));
      } catch (error) {
        return showToast(
          error instanceof TranslationLimitError
            ? "오늘 번역 횟수를 모두 썼어요. 내일 다시 쓸 수 있어요"
            : "번역하지 못했어요. 잠시 뒤 다시 시도해 주세요"
        );
      }
    }
    setIsTranslationShown(true);
  };

  const bubble = (
    <>
      {repliedTo && (
        <span className={styles.quote}>
          <strong>
            {repliedTo.senderNickname ?? repliedTo.sender}에게 답글
          </strong>
          {repliedTo.deletedFlag ? HIDDEN_TEXT : repliedTo.content}
        </span>
      )}
      <span ref={textRef} className={isUnfolded ? undefined : styles.clamped}>
        <MessageText
          content={isTranslationShown && translated ? translated : msg.content}
          keyword={searchKeyword}
        />
      </span>
      {isTranslationShown && (
        <span className={styles.original}>{msg.content}</span>
      )}
    </>
  );
  const bubbleClass = `${styles.bubble} ${
    isCurrentResult ? styles.current : ""
  }`;

  return (
    <div className={`${styles.message} ${isMine ? styles.mine : ""}`}>
      {!isMine && <Avatar look={getAvatarLook(msg.senderId ?? 0)} />}
      <div className={styles.column}>
        {!isMine && <span className={styles.sender}>{sender}</span>}
        <div className={styles.row}>
          {msg.deletedFlag ? (
            <div className={`${bubbleClass} ${styles.hidden}`}>
              {HIDDEN_TEXT}
            </div>
          ) : (
            <div ref={bubbleRef} className={bubbleClass}>
              {canReply || canTranslate ? (
                <button
                  type="button"
                  aria-haspopup="dialog"
                  className={styles.content}
                  onClick={() => setIsMenuOpen(true)}
                >
                  {bubble}
                </button>
              ) : (
                <div className={styles.content}>{bubble}</div>
              )}
              {!isUnfolded && (
                <button
                  type="button"
                  className={styles.more}
                  onClick={() => setIsOpen(true)}
                >
                  더 보기
                </button>
              )}
            </div>
          )}
          {msg.sentAt && (
            <time dateTime={msg.sentAt} className={styles.time}>
              {formatTime(msg.sentAt)}
            </time>
          )}
        </div>
        {canTranslate && !isMine && (isForeign || isTranslationShown) && (
          <button
            type="button"
            className={styles.translate}
            onClick={toggleTranslation}
          >
            <Icon name="translate" size={18} />
            {isTranslationShown ? "원문만 보기" : "번역하기"}
          </button>
        )}
      </div>
      {isMenuOpen && (
        <MessageMenu
          sender={sender}
          senderId={msg.senderId}
          content={msg.content}
          isTranslationShown={isTranslationShown}
          onReply={canReply ? () => onReply(msg) : undefined}
          onTranslate={canTranslate ? toggleTranslation : undefined}
          onHide={canReport ? () => setOpenDialog("hide") : undefined}
          onReport={canReport ? () => setOpenDialog("report") : undefined}
          onClose={() => setIsMenuOpen(false)}
        />
      )}
      {openDialog === "report" && msg.id !== undefined && (
        <ReportDialog chatId={msg.id} onClose={() => setOpenDialog(null)} />
      )}
      {openDialog === "hide" && msg.senderId !== undefined && (
        <HideUserDialog
          userId={msg.senderId}
          onClose={() => setOpenDialog(null)}
        />
      )}
    </div>
  );
}

class TranslationLimitError extends Error {}

async function translate(
  chatId: number | undefined,
  targetLang: TargetLang
): Promise<string> {
  const res = await fetch("/api/chat/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chatId: Number(chatId), targetLang }),
  });
  if (res.status === 429) throw new TranslationLimitError();
  if (!res.ok) throw new Error("번역에 실패했습니다.");

  const { translatedText } = await res.json();
  return translatedText;
}

function formatTime(sentAt: string): string {
  return new Date(sentAt).toLocaleTimeString("ko-KR", {
    timeZone: "Asia/Seoul",
    hour: "numeric",
    minute: "2-digit",
    hourCycle: "h23",
  });
}
