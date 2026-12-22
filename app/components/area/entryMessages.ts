import type { AreaEntryStatus } from "@/app/hooks/useAreaEntry";

export const ENTRY_MESSAGES: Record<AreaEntryStatus, string> = {
  idle: "",
  locating: "위치를 확인하고 있어요.",
  entering: "입장하고 있어요.",
  choose: "두 구역이 가까워요. 들어갈 곳을 골라 주세요.",
  outside: "아직 이 구역 밖이에요. 대화는 읽을 수 있어요.",
  inaccurate:
    "위치가 정확하지 않아요. 창가나 밖에서 다시 시도해 주세요. 대화는 읽을 수 있어요.",
  denied:
    "위치 권한이 꺼져 있어요. 브라우저의 사이트 설정에서 위치를 허용해 주세요. 대화는 읽을 수 있어요.",
  unavailable: "위치를 가져오지 못했어요. 잠시 뒤 다시 시도해 주세요.",
  signin: "로그인한 뒤 입장할 수 있어요.",
  error: "입장하지 못했어요. 잠시 뒤 다시 시도해 주세요.",
};

export const LOCATION_NOTICE =
  "위치 좌표는 이 기기에서만 확인하고 서버로 보내지 않아요. 서버에는 입장한 구역만 전달되고, 24시간 동안 글을 쓸 수 있어요.";
