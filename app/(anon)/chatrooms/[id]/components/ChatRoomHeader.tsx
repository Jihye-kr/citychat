"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getRoomFriend } from "@/app/components/area/rooms";
import Friends from "@/app/components/friends/Friends";
import Icon from "@/app/components/ui/Icon";
import IconButton from "@/app/components/ui/IconButton";
import { usePassWarning } from "@/app/hooks/usePassWarning";
import { useRemainingTime } from "@/app/hooks/useRemainingTime";
import type { RoomAccess } from "@/app/hooks/useRoomAccess";
import { useCurrentUser } from "@/app/components/session/SessionProvider";
import { getAreaByRoomId, TRIAL_ROOM } from "@/config/areas";
import ChatSearch from "./ChatSearch";
import styles from "./ChatRoomHeader.module.css";

const FRIEND_SIZE = { width: 140, height: 112 };

interface ChatRoomHeaderProps {
  roomId: number;
  access: RoomAccess;
  expiresAt: number | null;
  isSearchOpen: boolean;
  onSearchOpen: () => void;
  onSearch: (keyword: string, ids: number[]) => void;
  onSearchClose: () => void;
}

export default function ChatRoomHeader({
  roomId,
  access,
  expiresAt,
  isSearchOpen,
  onSearchOpen,
  onSearch,
  onSearchClose,
}: ChatRoomHeaderProps) {
  const name = useRoomName(roomId);
  const isLoggedIn = useCurrentUser() !== null;
  const remaining = useRemainingTime(expiresAt);
  usePassWarning(access === "write" ? expiresAt : null);
  const friends = useMemo(() => {
    const { friend, mood } = getRoomFriend(roomId);
    return [
      {
        id: friend,
        mood,
        x: 70,
        y: 9,
        scale: 0.7,
        faceScale: 1.2,
        shoulders: [170, 170] as const,
      },
    ];
  }, [roomId]);

  const getSubtitle = () => {
    if (roomId === TRIAL_ROOM.roomId) return "연습하는 방이에요";
    if (access === "checking") return "";
    if (access === "write") {
      // 구역에서 만료가 없는 사람은 운영자뿐이다.
      return remaining ? `쓰기 ${remaining} 남음` : "입장권 시간 제한 없음";
    }
    return isLoggedIn ? "읽기만 할 수 있어요" : "누구나 읽을 수 있어요";
  };

  if (isSearchOpen) {
    return (
      <header className={`${styles.header} ${styles.search}`}>
        <ChatSearch
          roomId={roomId}
          onResults={onSearch}
          onClose={onSearchClose}
        />
      </header>
    );
  }

  return (
    <header className={styles.header}>
      <div className={styles.friend}>
        <Friends {...FRIEND_SIZE} friends={friends} />
      </div>
      <div className={styles.buttons}>
        <Link href="/" aria-label="톡방 목록으로" className={styles.back}>
          <Icon name="back" />
        </Link>
        <IconButton icon="search" label="지난 소식 찾기" onClick={onSearchOpen} />
      </div>
      <div className={styles.text}>
        <h1>{name}</h1>
        <p suppressHydrationWarning>{getSubtitle()}</p>
      </div>
    </header>
  );
}

/** 설정에 없는 지난 도시 방만 서버에서 이름을 가져온다. */
function useRoomName(roomId: number): string {
  const knownName =
    roomId === TRIAL_ROOM.roomId
      ? TRIAL_ROOM.name
      : getAreaByRoomId(roomId)?.name;
  const [archivedName, setArchivedName] = useState("톡방");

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
