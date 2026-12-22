import type { AreaEntryStatus } from "@/app/hooks/useAreaEntry";
import type { IconName } from "../ui/Icon";

export interface EntryProblem {
  icon: IconName;
  title: string;
  description: string;
}

const ENTRY_PROBLEMS: Partial<Record<AreaEntryStatus, EntryProblem>> = {
  outside: {
    icon: "pin",
    title: "아직 구역 밖이에요",
    description:
      "강남역, 명동·을지로, 여의도 안에서 글을 쓸 수 있어요. 지금은 읽거나 체험 방에서 써 볼 수 있어요.",
  },
  inaccurate: {
    icon: "warn",
    title: "위치가 정확하지 않아요",
    description:
      "건물 안이나 지하에서는 오차가 커져요. 창가나 밖에서 다시 확인해 주세요.",
  },
  denied: {
    icon: "locate-off",
    title: "위치 권한이 꺼져 있어요",
    description: "브라우저에서 허용해야 글을 쓸 수 있어요.",
  },
  unavailable: {
    icon: "locate-off",
    title: "위치를 찾지 못했어요",
    description:
      "신호가 약하거나 휴대폰의 위치 기능이 꺼져 있을 수 있어요. 켜져 있는지 보고 다시 시도해 주세요.",
  },
  signin: {
    icon: "user",
    title: "로그인하면 들어갈 수 있어요",
    description:
      "입장권은 로그인한 사람에게 드려요. 로그인한 뒤 이 화면으로 돌아와요.",
  },
  error: {
    icon: "offline",
    title: "입장하지 못했어요",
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
