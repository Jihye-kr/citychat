"use client";

import { useState, type FormEvent } from "react";
import IconButton from "@/app/components/ui/IconButton";
import { useToastStore } from "@/app/stores/useToastStore";
import { searchMessages } from "@/app/components/searchMessages";
import styles from "./ChatSearch.module.css";

interface ChatSearchProps {
  roomId: number;
  onResults: (keyword: string, ids: number[]) => void;
  onClose: () => void;
}

export default function ChatSearch({
  roomId,
  onResults,
  onClose,
}: ChatSearchProps) {
  const [keyword, setKeyword] = useState("");
  const showToast = useToastStore((state) => state.show);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = keyword.trim();
    if (!trimmed) return showToast("search", "검색어를 적어 주세요");

    try {
      onResults(trimmed, await searchMessages(roomId, trimmed));
    } catch {
      showToast("warn", "검색하지 못했어요. 잠시 뒤 다시 시도해 주세요");
    }
  };

  return (
    <form role="search" className={styles.form} onSubmit={handleSubmit}>
      <IconButton icon="back" label="검색 닫기" onClick={onClose} />
      <input
        type="search"
        aria-label="대화 검색"
        placeholder="대화에서 찾기"
        value={keyword}
        onChange={(event) => setKeyword(event.target.value)}
        className={styles.input}
        enterKeyHint="search"
        autoFocus
      />
      <IconButton type="submit" icon="search" label="검색" />
    </form>
  );
}
