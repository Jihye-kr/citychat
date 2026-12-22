import RoomPile from "@/app/components/area/RoomPile";
import styles from "./RoomSidebar.module.css";

/** 데스크톱에서 방을 옮겨 다니는 목록 */
export default function RoomSidebar({ roomId }: { roomId: number }) {
  return (
    <nav aria-label="톡방" className={styles.sidebar}>
      <h2>톡방</h2>
      <RoomPile shape="sidebar" currentRoomId={roomId} />
    </nav>
  );
}
