import Link from "next/link";
import { TrialRoomLink } from "@/app/components/area/AreaList";
import AreaArt from "@/app/components/ui/AreaArt";
import { AREAS, TRIAL_ROOM } from "@/config/areas";
import styles from "./RoomSidebar.module.css";

/** 데스크톱에서 방을 옮겨 다니는 목록 */
export default function RoomSidebar({ roomId }: { roomId: number }) {
  return (
    <nav aria-label="구역" className={styles.sidebar}>
      <h2 className={styles.title}>구역</h2>
      {AREAS.map((area) => (
        <Link
          key={area.id}
          href={`/chatrooms/${area.roomId}`}
          aria-current={area.roomId === roomId ? "page" : undefined}
          className={styles.room}
        >
          <span className={styles.art}>
            <AreaArt areaId={area.id} />
          </span>
          <span className={styles.text}>
            <span className={styles.name}>{area.name}</span>
            <span className={styles.description}>{area.description}</span>
          </span>
        </Link>
      ))}
      <TrialRoomLink isCurrent={roomId === TRIAL_ROOM.roomId} />
    </nav>
  );
}
