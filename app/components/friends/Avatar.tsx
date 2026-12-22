import FriendFigure from "./FriendFigure";
import { FRIEND_COLORS, type FriendId, type Mood } from "./shapes";
import styles from "./friends.module.css";

const IDS = Object.keys(FRIEND_COLORS) as FriendId[];
const FRIENDLY_MOODS: Mood[] = [
  "smile",
  "happy",
  "dot",
  "laugh",
  "side",
  "wow",
  "wink",
];

export interface AvatarLook {
  id: FriendId;
  mood: Mood;
  color?: string;
}

/** 회원 번호마다 늘 같은 모양, 색, 표정을 고른다. */
export function getAvatarLook(userId: number): AvatarLook {
  return {
    id: IDS[userId % IDS.length],
    color: FRIEND_COLORS[IDS[(userId * 2 + Math.floor(userId / 5)) % 5]],
    mood: FRIENDLY_MOODS[userId % FRIENDLY_MOODS.length],
  };
}

/** 동그라미 안의 친구 얼굴. 이름 옆에만 쓰므로 화면 낭독기에서는 숨긴다. */
export default function Avatar({
  look,
  size = 42,
}: {
  look: AvatarLook;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={styles.avatar}
    >
      <FriendFigure
        placement={{
          ...look,
          x: 50,
          y: 15,
          scale: 0.66,
          faceScale: 1.45,
          shoulders: [150, 150],
        }}
        width={100}
        height={100}
      />
    </svg>
  );
}
