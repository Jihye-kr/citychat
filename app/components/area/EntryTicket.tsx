import type { Area } from "@/config/areas";
import AreaArt from "../ui/AreaArt";
import Button from "../ui/Button";
import styles from "./EntryTicket.module.css";

interface EntryTicketProps {
  /** 지금 있는 구역. 경계가 겹치는 곳에서는 두 개 이상이다. */
  areas: Area[];
  isEntering: boolean;
  onEnter: (area: Area) => void;
}

export default function EntryTicket({
  areas,
  isEntering,
  onEnter,
}: EntryTicketProps) {
  const isSingle = areas.length === 1;

  return (
    <section>
      <h1 className={styles.title}>
        {isSingle ? `${areas[0].name} 안에 있어요` : "두 구역 사이에 있어요"}
      </h1>
      <p className={styles.lead}>
        {isSingle
          ? "입장권을 받으면 24시간 동안 글을 쓸 수 있어요."
          : "들어갈 방을 골라 주세요. 나중에 옮길 수 있어요."}
      </p>
      <ul className={styles.tickets}>
        {areas.map((area) => (
          <li key={area.id} className={styles.ticket}>
            <div className={styles.art}>
              <AreaArt areaId={area.id} />
            </div>
            <div className={styles.stub}>
              <p>
                <span>{isSingle ? "쓰기 입장권" : "24시간 쓰기 입장권"}</span>
                <strong>{isSingle ? "24시간" : area.name}</strong>
              </p>
              <Button
                icon="ticket"
                disabled={isEntering}
                onClick={() => onEnter(area)}
              >
                {isEntering ? "들어가는 중" : "입장권 받고 들어가기"}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
