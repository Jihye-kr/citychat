// 시연용 톡방과 테스트 유저 설정.
//
// 테스트 유저는 실제 톡방과 같은 주소를 쓰지만 시연용 방의 글을 읽고 쓴다.
// 방 번호는 supabase/migrations의 add_demo.sql과 같아야 한다.
import { AREAS, TRIAL_ROOM } from "./areas";

const DEMO_ROOM_OFFSET = 100;
const DEMO_ROOM_IDS = [...AREAS, TRIAL_ROOM].map(
  ({ roomId }) => roomId + DEMO_ROOM_OFFSET
);

/** 한 시간에 새로 들어올 수 있는 테스트 유저 수 */
export const HOURLY_GUEST_LIMIT = 100;
/** 테스트 유저 한 명이 하루에 새로 번역할 수 있는 횟수 */
export const GUEST_TRANSLATION_LIMIT = 5;
/** 테스트 유저 전체가 나눠 쓰는 하루 번역 횟수 */
export const GUEST_TRANSLATION_TOTAL_LIMIT = 100;

export function isDemoRoomId(roomId: number): boolean {
  return DEMO_ROOM_IDS.includes(roomId);
}

/** 실제 톡방 번호를 시연용 방 번호로 바꾼다. 시연용 방이 없는 톡방이면 null */
export function toDemoRoomId(roomId: number): number | null {
  const demoRoomId = roomId + DEMO_ROOM_OFFSET;
  return isDemoRoomId(demoRoomId) ? demoRoomId : null;
}

/** 시연용 방 번호를 화면에서 쓰는 톡방 번호로 되돌린다. */
export function fromDemoRoomId(roomId: number): number {
  return isDemoRoomId(roomId) ? roomId - DEMO_ROOM_OFFSET : roomId;
}
