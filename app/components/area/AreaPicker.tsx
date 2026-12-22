"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AREAS } from "@/config/areas";
import { useAreaEntry } from "@/app/hooks/useAreaEntry";
import { useUserStore } from "@/app/stores/useUserStore";
import { ENTRY_MESSAGES, LOCATION_NOTICE } from "./entryMessages";
import styles from "./area.module.css";

export default function AreaPicker() {
  const router = useRouter();
  const user = useUserStore((state) => state.user);
  const { status, choices, start, enter } = useAreaEntry((roomId) =>
    router.push(`/chatrooms/${roomId}`)
  );
  const isBusy = status === "locating" || status === "entering";

  const handleStart = () => {
    if (!user) return router.push("/signin");
    start();
  };

  return (
    <div className={styles.picker}>
      <p>지금 있는 동네의 채팅방에서 먹거리와 소식을 나눠 보세요.</p>
      <button
        className={styles.primaryButton}
        onClick={handleStart}
        disabled={isBusy}
      >
        내 위치로 입장하기
      </button>
      <p className={styles.notice}>{LOCATION_NOTICE}</p>
      <p role="status">{ENTRY_MESSAGES[status]}</p>

      {status === "choose" && (
        <div className={styles.choices}>
          {choices.map((area) => (
            <button
              key={area.id}
              className={styles.secondaryButton}
              onClick={() => enter(area)}
            >
              {area.name}
            </button>
          ))}
        </div>
      )}

      <ul className={styles.areaList}>
        {AREAS.map((area) => (
          <li key={area.id} className={styles.areaItem}>
            <h2>{area.name}</h2>
            <p>{area.description}</p>
            <div className={styles.choices}>
              <Link href={`/chatrooms/${area.roomId}`}>대화 읽기</Link>
              <Link href={`/cities/1?area=${area.id}`}>근처 정보</Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
