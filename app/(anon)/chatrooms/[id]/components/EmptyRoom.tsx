import Stage from "@/app/components/friends/Stage";
import { getRoomFriend } from "@/app/components/area/rooms";
import Hero from "@/app/components/ui/Hero";
import styles from "./EmptyRoom.module.css";

/** 아직 글이 없는 방 */
export default function EmptyRoom({
  roomId,
  canWrite,
}: {
  roomId: number;
  canWrite: boolean;
}) {
  return (
    <div className={styles.empty}>
      <div className={styles.text}>
        <Hero title="아직 조용해요">
          {canWrite
            ? "지금 보이는 걸 먼저 알려 주세요. 교통, 먹거리, 행사 뭐든 좋아요."
            : "새 소식이 올라오면 여기에 보여요."}
        </Hero>
      </div>
      <Stage friend={getRoomFriend(roomId).friend} mood="sleep" />
    </div>
  );
}
