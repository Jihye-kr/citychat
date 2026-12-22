import RoomCard, { ROOM_CARDS } from "@/app/components/area/RoomCard";
import styles from "./RoomSidebar.module.css";

/** 데스크톱에서 방을 옮겨 다니는 목록 */
export default function RoomSidebar({ roomId }: { roomId: number }) {
  return (
    <nav aria-label="톡방" className={styles.sidebar}>
      <h2>톡방</h2>
      <ul className={styles.stack}>
        {ROOM_CARDS.map((room) => (
          <li key={room.roomId}>
            <RoomCard room={room} isCurrent={room.roomId === roomId} />
          </li>
        ))}
      </ul>
    </nav>
  );
}
