import type { AreaEntryStatus } from "@/app/hooks/useAreaEntry";
import type { Mood } from "../friends/shapes";

export interface EntryProblem {
  mood: Mood;
  title: string;
  description: string;
}

const ENTRY_PROBLEMS: Partial<Record<AreaEntryStatus, EntryProblem>> = {
  outside: {
    mood: "sad",
    title: "아직 동네 밖이에요",
    description:
      "소식은 동네 안에서만 올릴 수 있어요. 읽기는 어디서든 할 수 있어요. 체험 방에서는 바로 써 볼 수 있어요.",
  },
  inaccurate: {
    mood: "hmm",
    title: "위치가 정확하지 않아요",
    description:
      "건물 안이나 지하에서는 오차가 커져요. 창가나 밖에서 다시 확인해 주세요.",
  },
  denied: {
    mood: "hmm",
    title: "위치 권한이 꺼져 있어요",
    description:
      "위치를 허용하면 소식을 올릴 수 있어요. 좌표는 이 기기 밖으로 보내지 않아요.",
  },
  unavailable: {
    mood: "wow",
    title: "위치를 찾지 못했어요",
    description:
      "신호가 약하거나 위치가 꺼졌을 수 있어요. 확인하고 다시 시도해 주세요.",
  },
  signin: {
    mood: "smile",
    title: "로그인하면 올릴 수 있어요",
    description: "읽기는 그냥 해도 돼요. 소식을 올리려면 로그인해 주세요.",
  },
  error: {
    mood: "sad",
    title: "들어가지 못했어요",
    description:
      "위치는 확인했는데 연결이 끊겼어요. 인터넷을 확인하고 다시 시도해 주세요.",
  },
};

/** 입장이 막힌 상태면 보여 줄 안내를, 아니면 undefined를 돌려준다. */
export function getEntryProblem(
  status: AreaEntryStatus
): EntryProblem | undefined {
  return ENTRY_PROBLEMS[status];
}
