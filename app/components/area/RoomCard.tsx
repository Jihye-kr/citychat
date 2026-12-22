import Link from "next/link";
import { AREAS, TRIAL_ROOM } from "@/config/areas";
import Icon from "../ui/Icon";
import styles from "./RoomCard.module.css";

/** 화면에 카드로 보여주는 방. tone은 globals.css의 카드 색 이름이다. */
export const ROOM_CARDS = [
  ...AREAS.map(({ id, roomId, name, description }) => ({
    tone: id,
    roomId,
    name,
    description,
  })),
  { tone: "trial", ...TRIAL_ROOM },
];

interface RoomCardProps {
  room: (typeof ROOM_CARDS)[number];
  isCurrent?: boolean;
}

/** 방 하나로 가는 색 카드. 크기와 겹치는 정도는 감싸는 목록이 정한다. */
export default function RoomCard({ room, isCurrent = false }: RoomCardProps) {
  return (
    <Link
      href={`/chatrooms/${room.roomId}`}
      data-tone={room.tone}
      aria-current={isCurrent ? "page" : undefined}
      className={styles.card}
    >
      <span className={styles.text}>
        <span className={styles.name}>{room.name}</span>
        <span className={styles.description}>{room.description}</span>
      </span>
      <Icon name="next" />
    </Link>
  );
}
