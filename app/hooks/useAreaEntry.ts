"use client";

import { useState } from "react";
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
  | "choose" // 두 구역 이상에 걸쳐 직접 골라야 함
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
 */
export function useAreaEntry(onEntered: (roomId: number) => void) {
  const [status, setStatus] = useState<AreaEntryStatus>("idle");
  const [choices, setChoices] = useState<Area[]>([]);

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
    setStatus("locating");

    let judgement: PositionJudgement;
    try {
      judgement = await locate();
    } catch (error) {
      const isDenied =
        (error as GeolocationPositionError).code === 1; // PERMISSION_DENIED
      return setStatus(isDenied ? "denied" : "unavailable");
    }

    if (judgement.status !== "inside") return setStatus(judgement.status);

    const areas = targetAreaId
      ? judgement.areas.filter((area) => area.id === targetAreaId)
      : judgement.areas;
    if (areas.length === 0) return setStatus("outside");
    if (areas.length === 1) return enter(areas[0]);

    setChoices(areas);
    setStatus("choose");
  };

  return { status, choices, start, enter };
}
