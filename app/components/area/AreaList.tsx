import type { ReactNode } from "react";
import RoomCard, { ROOM_CARDS } from "./RoomCard";
import styles from "./AreaList.module.css";

interface AreaListProps {
  title: string;
  rooms: typeof ROOM_CARDS;
  /** 제목 오른쪽 버튼 */
  action?: ReactNode;
}

/** 방 카드를 서류철처럼 포개서 보여준다. */
export default function AreaList({ title, rooms, action }: AreaListProps) {
  return (
    <section>
      <div className={styles.head}>
        <h2>
          {title} <span className={styles.count}>{rooms.length}</span>
        </h2>
        {action}
      </div>
      <ul className={styles.stack}>
        {rooms.map((room) => (
          <li key={room.roomId}>
            <RoomCard room={room} />
          </li>
        ))}
      </ul>
    </section>
  );
}
