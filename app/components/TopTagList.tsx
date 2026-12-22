"use client";

import { useQuery } from "@tanstack/react-query";
import { useToastStore } from "@/app/stores/useToastStore";
import { queryKeys } from "@/config/queryKeys";
import { searchMessages } from "./searchMessages";
import Chip from "./ui/Chip";
import styles from "./TopTagList.module.css";

const getTopTags = async (roomId: number): Promise<{ tag: string }[]> => {
  const res = await fetch(`/api/chat/top-tags?roomId=${roomId}`);
  if (!res.ok) throw new Error("인기 태그를 불러오지 못했습니다.");
  return res.json();
};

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
  const showToast = useToastStore((state) => state.show);
  // 인기 태그는 없어도 대화를 읽을 수 있어서, 가져오지 못해도 알리지 않는다.
  const { data = [] } = useQuery({
    queryKey: queryKeys.topTags(roomId),
    queryFn: () => getTopTags(roomId),
  });
  const tags = data.map(({ tag }) => `#${tag}`);

  const handleClick = async (tag: string) => {
    if (tag === selectedKeyword) return onClear();
    try {
      onSelect(tag, await searchMessages(roomId, tag));
    } catch {
      showToast("태그를 찾지 못했어요. 잠시 뒤 다시 시도해 주세요");
    }
  };

  // 태그가 늦게 와도 대화가 밀리지 않게 자리를 남겨 둔다.
  if (tags.length === 0) return <div className={styles.list} />;

  return (
    <ul aria-label="인기 태그" className={styles.list}>
      {tags.map((tag) => (
        <li key={tag}>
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
