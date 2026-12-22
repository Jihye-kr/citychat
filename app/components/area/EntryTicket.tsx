import type { Area } from "@/config/areas";
import Friends from "../friends/Friends";
import type { Placement } from "../friends/geometry";
import type { FriendId } from "../friends/shapes";
import TabPage from "../layout/TabPage";
import Button from "../ui/Button";
import Hero from "../ui/Hero";
import styles from "./EntryTicket.module.css";

const WIDTH = 390;
const HEIGHT = 900;

const createTicket = (id: FriendId): Placement[] => [
  { id, mood: "happy", x: 186, y: 8, scale: 1.6, shoulders: [270, 270] },
];
const TICKETS: Record<string, Placement[]> = {
  "gangnam-station": createTicket("gangnam-station"),
  "myeongdong-euljiro": createTicket("myeongdong-euljiro"),
  yeouido: createTicket("yeouido"),
};

interface EntryTicketProps {
  /** 지금 있는 동네. 경계가 겹치는 곳에서는 두 개 이상이다. */
  areas: Area[];
  isEntering: boolean;
  onEnter: (area: Area) => void;
  onCancel: () => void;
}

/** 동네 안에 있을 때 입장권을 받는 화면 */
export default function EntryTicket({
  areas,
  isEntering,
  onEnter,
  onCancel,
}: EntryTicketProps) {
  const isSingle = areas.length === 1;

  return (
    <TabPage
      wide
      backdrop={
        <ul className={styles.tickets}>
          {areas.map((area) => (
            <li key={area.id} data-tone={area.id} className={styles.ticket}>
              <div className={styles.friend}>
                <Friends
                  width={WIDTH}
                  height={HEIGHT}
                  friends={TICKETS[area.id]}
                />
              </div>
              <div className={styles.content}>
                <p>{area.name} 쓰기 입장권</p>
                <p className={styles.hours}>
                  <span className={styles.number}>24</span>시간
                </p>
                <Button wide disabled={isEntering} onClick={() => onEnter(area)}>
                  {isEntering
                    ? "들어가는 중"
                    : isSingle
                      ? "입장권 받고 들어가기"
                      : "들어가기"}
                </Button>
                <button
                  type="button"
                  className={styles.cancel}
                  onClick={onCancel}
                >
                  다른 톡방 읽기
                </button>
              </div>
            </li>
          ))}
        </ul>
      }
    >
      <Hero
        title={
          isSingle ? `${areas[0].name} 안에 있어요` : "두 동네 사이에 있어요"
        }
      >
        {isSingle
          ? "입장권을 받으면 24시간 동안 소식을 올릴 수 있어요."
          : "들어갈 톡방을 골라 주세요. 나중에 옮길 수 있어요."}
      </Hero>
    </TabPage>
  );
}
