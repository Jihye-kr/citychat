"use client";

import { useEffect, useState } from "react";
import { useToastStore } from "@/app/stores/useToastStore";
import { searchMessages } from "./searchMessages";
import Chip from "./ui/Chip";
import { ROOM_CARDS } from "./area/RoomCard";
import styles from "./TopTagList.module.css";

interface TopTagListProps {
  roomId: number;
  /** 지금 찾고 있는 말. "#점심"처럼 태그와 같으면 그 태그가 눌린 모양이 된다. */
  selectedKeyword: string;
  onSelect: (keyword: string, ids: number[]) => void;
  onClear: () => void;
}

export default function TopTagList({
  roomId,
  selectedKeyword,
  onSelect,
  onClear,
}: TopTagListProps) {
  const [tags, setTags] = useState<string[]>([]);
  const showToast = useToastStore((state) => state.show);

  useEffect(() => {
    let isCurrent = true;
    fetch(`/api/chat/top-tags?roomId=${roomId}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data: { tag: string }[]) => {
        if (isCurrent) setTags(data.map(({ tag }) => `#${tag}`));
      })
      .catch(() => {}); // 인기 태그는 없어도 대화를 읽을 수 있다.
    return () => {
      isCurrent = false;
    };
  }, [roomId]);

  const handleClick = async (tag: string) => {
    if (tag === selectedKeyword) return onClear();
    try {
      onSelect(tag, await searchMessages(roomId, tag));
    } catch {
      showToast("warn", "태그를 찾지 못했어요. 잠시 뒤 다시 시도해 주세요");
    }
  };

  if (tags.length === 0) return null;

  return (
    <ul aria-label="인기 태그" className={styles.list}>
      {tags.map((tag, index) => (
        <li
          key={tag}
          data-tone={ROOM_CARDS[index % ROOM_CARDS.length].tone}
          style={{ zIndex: tags.length - index }}
        >
          <Chip
            selected={tag === selectedKeyword}
            onClick={() => handleClick(tag)}
          >
            {tag}
          </Chip>
        </li>
      ))}
    </ul>
  );
}
