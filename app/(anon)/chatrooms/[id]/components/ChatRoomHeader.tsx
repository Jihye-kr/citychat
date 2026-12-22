"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "@/app/components/ui/Icon";
import IconButton from "@/app/components/ui/IconButton";
import { useRemainingTime } from "@/app/hooks/useRemainingTime";
import type { RoomAccess } from "@/app/hooks/useRoomAccess";
import { useUserStore } from "@/app/stores/useUserStore";
import { getAreaByRoomId, TRIAL_ROOM } from "@/config/areas";
import ChatSearch from "./ChatSearch";
import styles from "./ChatRoomHeader.module.css";

interface ChatRoomHeaderProps {
  roomId: number;
  access: RoomAccess;
  expiresAt: number | null;
  onSearch: (keyword: string, ids: number[]) => void;
  onSearchClose: () => void;
}

export default function ChatRoomHeader({
  roomId,
  access,
  expiresAt,
  onSearch,
  onSearchClose,
}: ChatRoomHeaderProps) {
  const name = useRoomName(roomId);
  const isLoggedIn = useUserStore((state) => state.user !== null);
  const remaining = useRemainingTime(expiresAt);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const getSubtitle = () => {
    if (roomId === TRIAL_ROOM.roomId) return "동네 방이 아니에요";
    if (access === "checking") return "";
    if (access === "write") return remaining && `쓰기 ${remaining} 남음`;
    return isLoggedIn ? "읽기만 할 수 있어요" : "누구나 읽을 수 있어요";
  };

  if (isSearchOpen) {
    return (
      <header className={styles.header}>
        <ChatSearch
          roomId={roomId}
          onResults={onSearch}
          onClose={() => {
            setIsSearchOpen(false);
            onSearchClose();
          }}
        />
      </header>
    );
  }

  return (
    <header className={styles.header}>
      <Link href="/" aria-label="구역 목록으로" className={styles.back}>
        <Icon name="back" />
      </Link>
      <div className={styles.text}>
        <h1>{name}</h1>
        <p>{getSubtitle()}</p>
      </div>
      <IconButton
        icon="search"
        label="대화 검색"
        onClick={() => setIsSearchOpen(true)}
      />
    </header>
  );
}

/** 설정에 없는 지난 도시 방만 서버에서 이름을 가져온다. */
function useRoomName(roomId: number): string {
  const knownName =
    roomId === TRIAL_ROOM.roomId
      ? TRIAL_ROOM.name
      : getAreaByRoomId(roomId)?.name;
  const [archivedName, setArchivedName] = useState("채팅방");

  useEffect(() => {
    if (knownName) return;
    let isCurrent = true;
    fetch(`/api/chat/rooms?roomId=${roomId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((room) => {
        if (isCurrent && room?.chatRoomName) {
          setArchivedName(room.chatRoomName);
        }
      })
      .catch(() => {}); // 이름을 못 가져와도 대화는 읽을 수 있다.
    return () => {
      isCurrent = false;
    };
  }, [roomId, knownName]);

  return knownName ?? archivedName;
}
