"use client";

import { useState, type ReactNode } from "react";
import AskLocationDialog from "@/app/components/area/AskLocationDialog";
import EntryDialog from "@/app/components/area/EntryDialog";
import { getRoomFriend } from "@/app/components/area/rooms";
import Avatar from "@/app/components/friends/Avatar";
import { usePageRouter } from "@/app/components/motion/usePageRouter";
import Button from "@/app/components/ui/Button";
import Lines from "@/app/components/ui/Lines";
import {
  readPosition,
  useAreaEntry,
  type AreaEntryStatus,
} from "@/app/hooks/useAreaEntry";
import { useGoToSignin } from "@/app/hooks/useGoToSignin";
import { useToastStore } from "@/app/stores/useToastStore";
import { useUserStore } from "@/app/stores/useUserStore";
import { getAreaByRoomId, type Area } from "@/config/areas";
import { judgePosition, type Position } from "@/utils/area/judgePosition";
import { needsLocationPrompt } from "@/utils/area/needsLocationPrompt";
import type { MapView } from "../mapData";
import {
  formatDistance,
  getNearestAreas,
  withSubject,
} from "../nearestAreas";
import MapPage from "./MapPage";
import MyLocation from "./MyLocation";
import styles from "./MapPage.module.css";

/** 세 동네 지도와 내 위치. 위치는 이 화면 안에서만 쓰고 저장하거나 보내지 않는다. */
export default function LocatedMap({
  map,
  view,
}: {
  map: ReactNode;
  view: Pick<MapView, "center" | "width" | "height" | "scale">;
}) {
  const router = usePageRouter();
  const isLoggedIn = useUserStore((state) => state.user !== null);
  const hasEveryPass = useUserStore(
    ({ user }) => user?.userRole === "admin" || user?.isDemoGuest === true
  );
  const showToast = useToastStore((state) => state.show);
  const goToSignin = useGoToSignin();
  const [position, setPosition] = useState<Position | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [problem, setProblem] = useState<AreaEntryStatus>("idle");
  const { status, enter, cancel } = useAreaEntry((roomId) => {
    showToast(`${getAreaByRoomId(roomId)?.name} 입장권을 받았어요`);
    router.push(`/chatrooms/${roomId}`);
  });

  const locate = async () => {
    setIsAsking(false);
    setProblem("idle");
    setIsLocating(true);
    const result = await readPosition();
    setIsLocating(false);
    if (typeof result === "string") return setProblem(result);
    if (judgePosition(result).status === "inaccurate") {
      return setProblem("inaccurate");
    }
    setPosition(result);
  };

  const handleLocate = async () => {
    if (await needsLocationPrompt()) return setIsAsking(true);
    locate();
  };

  const handleEnter = (area: Area) => {
    if (!isLoggedIn) return setProblem("signin");
    enter(area);
  };

  const judgement = position && judgePosition(position);
  const isEntering = status === "entering";

  return (
    <MapPage
      title="동네 지도"
      map={
        <div className={styles.layers}>
          {map}
          {position && (
            <svg
              aria-hidden="true"
              viewBox={`0 0 ${view.width} ${view.height}`}
              className={styles.overlay}
            >
              <MyLocation position={position} view={view} />
            </svg>
          )}
        </div>
      }
    >
      {judgement?.status === "inside" ? (
        <>
          <Intro title={`${judgement.areas[0].name} 안에 있어요`}>
            입장권을 받으면 24시간 동안 소식을 올릴 수 있어요.
          </Intro>
          <Button
            wide
            disabled={isEntering}
            onClick={() => handleEnter(judgement.areas[0])}
          >
            {isEntering ? "들어가는 중" : "입장권 받고 들어가기"}
          </Button>
        </>
      ) : position ? (
        <Distances position={position} hasEveryPass={hasEveryPass} />
      ) : (
        <>
          <Intro title="톡방은 이 세 곳에 있어요">
            선 안쪽에서 소식을 올릴 수 있어요. 동네를 누르면 크게 보여요.
          </Intro>
          <Button
            wide
            icon="locate"
            disabled={isLocating}
            onClick={handleLocate}
          >
            {isLocating ? "위치를 찾고 있어요" : "내 위치 보기"}
          </Button>
        </>
      )}
      <p className={styles.small}>내 위치는 이 기기 안에서만 그려요.</p>

      {isAsking && (
        <AskLocationDialog
          onClose={() => setIsAsking(false)}
          onConfirm={locate}
        />
      )}
      <EntryDialog
        status={problem === "idle" ? status : problem}
        onClose={() => {
          setProblem("idle");
          cancel();
        }}
        onRetry={locate}
        onSignin={goToSignin}
      />
    </MapPage>
  );
}

function Intro({ title, children }: { title: string; children: string }) {
  return (
    <div>
      <h2>{title}</h2>
      <p className={styles.lead}>
        <Lines>{children}</Lines>
      </p>
    </div>
  );
}

/** 동네 밖에 있을 때 동네마다 얼마나 먼지 보여준다. */
function Distances({
  position,
  hasEveryPass,
}: {
  position: Position;
  hasEveryPass: boolean;
}) {
  const nearest = getNearestAreas(position);

  return (
    <>
      <Intro title={`${withSubject(nearest[0].area.name)} 가장 가까워요`}>
        {hasEveryPass
          ? "모든 동네 입장권이 있어서 동네 밖에서도 쓸 수 있어요."
          : "지금은 동네 밖이라 읽기만 할 수 있어요."}
      </Intro>
      <ul className={styles.distances}>
        {nearest.map(({ area, meters }) => {
          const { friend, mood } = getRoomFriend(area.roomId);
          return (
            <li key={area.id}>
              <Avatar look={{ id: friend, mood }} />
              <strong>{area.name}</strong>
              <span>{formatDistance(meters)}</span>
            </li>
          );
        })}
      </ul>
    </>
  );
}
