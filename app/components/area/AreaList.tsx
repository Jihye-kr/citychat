import Link from "next/link";
import { TRIAL_ROOM, type Area } from "@/config/areas";
import AreaArt from "../ui/AreaArt";
import Icon from "../ui/Icon";
import styles from "./AreaList.module.css";

interface AreaListProps {
  title: string;
  areas: readonly Area[];
  /** 그림 없이 이름만 보여준다. */
  compact: boolean;
}

export default function AreaList({ title, areas, compact }: AreaListProps) {
  return (
    <section>
      <h2 className={styles.title}>{title}</h2>
      <ul className={compact ? styles.compactList : styles.list}>
        {areas.map((area) => (
          <li key={area.id}>
            <Link
              href={`/chatrooms/${area.roomId}`}
              className={compact ? styles.row : styles.card}
            >
              {compact ? (
                <>
                  <span className={styles.name}>{area.name}</span>
                  <span className={styles.rowAction}>읽기</span>
                </>
              ) : (
                <>
                  <span className={styles.art}>
                    <AreaArt areaId={area.id} />
                  </span>
                  <span className={styles.info}>
                    <span className={styles.name}>{area.name}</span>
                    <span className={styles.description}>
                      {area.description}
                    </span>
                  </span>
                  <span className={styles.stub}>
                    <Icon name="next" />
                    읽기
                  </span>
                </>
              )}
            </Link>
          </li>
        ))}
        <li className={styles.trialItem}>
          <TrialRoomLink />
        </li>
      </ul>
    </section>
  );
}

export function TrialRoomLink({ isCurrent = false }: { isCurrent?: boolean }) {
  return (
    <Link
      href={`/chatrooms/${TRIAL_ROOM.roomId}`}
      aria-current={isCurrent ? "page" : undefined}
      className={styles.trial}
    >
      <span className={styles.trialIcon}>
        <Icon name="chat" />
      </span>
      <span className={styles.trialText}>
        <span className={styles.name}>{TRIAL_ROOM.name}</span>
        <span className={styles.description}>{TRIAL_ROOM.description}</span>
      </span>
      <Icon name="next" size={18} />
    </Link>
  );
}
