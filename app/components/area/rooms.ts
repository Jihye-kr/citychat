import type { FriendId, Mood } from "../friends/shapes";
import { AREAS, TRIAL_ROOM } from "@/config/areas";

export interface Room {
  /** 방을 맡은 친구. globals.css의 data-tone 이름이기도 하다. */
  friend: FriendId;
  mood: Mood;
  roomId: number;
  name: string;
  description: string;
}

const MOODS: Record<string, Mood> = {
  "gangnam-station": "smile",
  "myeongdong-euljiro": "happy",
  yeouido: "dot",
};

/** 목록에 보여주는 방 */
export const ROOMS: readonly Room[] = [
  ...AREAS.map(({ id, roomId, name, description }) => ({
    friend: id as FriendId,
    mood: MOODS[id],
    roomId,
    name,
    description,
  })),
  { friend: "trial", mood: "laugh", ...TRIAL_ROOM },
];

/** 방을 맡은 친구. 지난 도시 방은 구름이 맡는다. */
export function getRoomFriend(roomId: number): Pick<Room, "friend" | "mood"> {
  return (
    ROOMS.find((room) => room.roomId === roomId) ?? {
      friend: "cloud",
      mood: "sleep",
    }
  );
}
