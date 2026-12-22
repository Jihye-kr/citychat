// 시연용 톡방과 테스트 유저 설정.
//
// 테스트 유저는 실제 톡방과 같은 주소를 쓰지만 시연용 방의 글을 읽고 쓴다.
// 방과 PERSONAS의 id는 supabase/migrations의 add_demo.sql과 같아야 한다.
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

export interface Persona {
  /** users.user_id */
  id: string;
  nickname: string;
  style: string;
}

export interface DemoArea {
  id: string;
  /** 서울 실시간 도시데이터의 장소 이름 */
  places: readonly string[];
  /** 서울 전체 뉴스 가운데 이 말이 든 것만 이 동네 소식으로 본다. */
  keywords: readonly string[];
  personas: readonly Persona[];
}

export const DEMO_AREAS: readonly DemoArea[] = [
  {
    id: "gangnam-station",
    places: ["강남역"],
    keywords: ["강남역", "신논현", "강남대로", "강남스퀘어"],
    personas: [
      { id: "demo_p01", nickname: "강남사는직장인", style: "30대. 짧고 담백한 '~요' 말투" },
      { id: "demo_p02", nickname: "하루두커피", style: "20대. ㅋㅋ를 자주 쓰고 밝음" },
      { id: "demo_p03", nickname: "신논현주민", style: "동네를 잘 아는 40대. 차분하게 정리해 줌" },
      { id: "demo_p04", nickname: "퇴근은언제", style: "직장인. 투덜대지만 유쾌한 반말 섞인 혼잣말" },
      { id: "demo_p05", nickname: "약속은11번출구", style: "대학생. 질문을 많이 함" },
    ],
  },
  {
    id: "myeongdong-euljiro",
    places: ["명동 관광특구"],
    keywords: ["명동", "을지로", "청계천", "남대문로"],
    personas: [
      { id: "demo_p06", nickname: "을지로3가", style: "30대. 무심하고 짧은 말투" },
      { id: "demo_p07", nickname: "골목산책", style: "50대. 다정하고 맞춤법이 바름" },
      { id: "demo_p08", nickname: "명동출근러", style: "직장인. '~네요', '~더라고요'를 씀" },
      { id: "demo_p09", nickname: "필름카메라", style: "20대. 사진과 야경을 좋아하고 ㅎㅎ를 씀" },
      { id: "demo_p10", nickname: "Emma_in_Seoul", style: "서울 여행 중인 외국인. 쉬운 영어로만 씀" },
    ],
  },
  {
    id: "yeouido",
    places: ["여의도", "여의도한강공원"],
    keywords: ["여의도", "여의나루", "더현대 서울"],
    personas: [
      { id: "demo_p11", nickname: "여의도점심팟", style: "직장인. 먹는 이야기를 좋아하고 ㅋㅋ를 씀" },
      { id: "demo_p12", nickname: "한강러닝", style: "달리기를 좋아하는 30대. 날씨에 민감함" },
      { id: "demo_p13", nickname: "샛강산책", style: "동네 주민 40대. 차분한 '~요' 말투" },
      { id: "demo_p14", nickname: "주말엔한강", style: "아이 키우는 부모. 궁금한 게 많음" },
      { id: "demo_p15", nickname: "Leo_travels", style: "서울 여행 중인 외국인. 쉬운 영어로만 씀" },
    ],
  },
];
