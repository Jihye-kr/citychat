"use client";

import { useRef, useState } from "react";
import type { Area } from "@/config/areas";
import {
  judgePosition,
  type Position,
  type PositionJudgement,
} from "@/utils/area/judgePosition";

export type AreaEntryStatus =
  | "idle"
  | "locating"
  | "entering"
  | "choose" // 들어갈 구역을 골라야 함
  | "outside"
  | "inaccurate"
  | "denied"
  | "unavailable"
  | "signin"
  | "error";

function readPosition(): Promise<Position> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve(coords),
      reject,
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 0 }
    );
  });
}

// 오차가 크면 한 번 더 재 본다. 다시 재지 못하면 첫 결과를 쓴다.
async function locate(): Promise<PositionJudgement> {
  const first = judgePosition(await readPosition());
  if (first.status !== "inaccurate") return first;

  try {
    return judgePosition(await readPosition());
  } catch {
    return first;
  }
}

/**
 * 위치를 확인하고 구역에 입장한다. 좌표는 이 훅 밖으로 나가지 않는다.
 * onEntered에는 입장한 방 번호가 전달된다.
 * confirm을 켜면 구역이 하나여도 바로 입장하지 않고 choose 상태에서 기다린다.
 */
export function useAreaEntry(
  onEntered: (roomId: number) => void,
  { confirm = false }: { confirm?: boolean } = {}
) {
  const [status, setStatus] = useState<AreaEntryStatus>("idle");
  const [choices, setChoices] = useState<Area[]>([]);
  // 그만둔 위치 확인이 뒤늦게 끝나도 화면을 바꾸지 않게 한다.
  const latestRun = useRef(0);

  const enter = async (area: Area) => {
    setStatus("entering");
    try {
      const res = await fetch("/api/areas/enter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ areaId: area.id }),
      });
      if (res.status === 401) return setStatus("signin");
      if (!res.ok) return setStatus("error");

      const { roomId } = await res.json();
      setStatus("idle");
      onEntered(roomId);
    } catch {
      setStatus("error");
    }
  };

  /** targetAreaId를 주면 그 구역에 있을 때만 입장한다. */
  const start = async (targetAreaId?: string) => {
    if (!("geolocation" in navigator)) return setStatus("unavailable");
    const run = ++latestRun.current;
    setStatus("locating");

    let judgement: PositionJudgement;
    try {
      judgement = await locate();
    } catch (error) {
      if (run !== latestRun.current) return;
      const isDenied =
        (error as GeolocationPositionError).code === 1; // PERMISSION_DENIED
      return setStatus(isDenied ? "denied" : "unavailable");
    }

    if (run !== latestRun.current) return;
    if (judgement.status !== "inside") return setStatus(judgement.status);

    const areas = targetAreaId
      ? judgement.areas.filter((area) => area.id === targetAreaId)
      : judgement.areas;
    if (areas.length === 0) return setStatus("outside");
    if (areas.length === 1 && !confirm) return enter(areas[0]);

    setChoices(areas);
    setStatus("choose");
  };

  const cancel = () => {
    latestRun.current += 1;
    setStatus("idle");
  };

  return { status, choices, start, enter, cancel };
}
