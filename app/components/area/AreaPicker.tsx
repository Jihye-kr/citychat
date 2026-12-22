"use client";

import { useState } from "react";
import { useAreaEntry } from "@/app/hooks/useAreaEntry";
import { useGoToSignin } from "@/app/hooks/useGoToSignin";
import { useToastStore } from "@/app/stores/useToastStore";
import { useUserStore } from "@/app/stores/useUserStore";
import { getAreaByRoomId } from "@/config/areas";
import { needsLocationPrompt } from "@/utils/area/needsLocationPrompt";
import Friends from "../friends/Friends";
import type { Placement } from "../friends/geometry";
import TabPage from "../layout/TabPage";
import { usePageRouter } from "../motion/usePageRouter";
import Button, { ButtonLink } from "../ui/Button";
import Hero from "../ui/Hero";
import Lines from "../ui/Lines";
import AskLocationDialog from "./AskLocationDialog";
import EntryDialog from "./EntryDialog";
import EntryTicket from "./EntryTicket";
import RoomPile from "./RoomPile";
import styles from "./AreaPicker.module.css";

/** 위치를 찾는 동안 여기저기 두리번거리는 친구들 */
const SEARCHERS: Placement[] = [
  { id: "yeouido", x: 120, y: 6, scale: 1.1, mood: "side", shoulders: [300, 420] },
  { id: "trial", x: 276, y: 86, scale: 1.1, mood: "side", shoulders: [440, 330] },
  { id: "cloud", x: 110, y: 196, scale: 1.1, mood: "side", shoulders: [420, 470] },
  {
    id: "myeongdong-euljiro",
    x: 286,
    y: 290,
    scale: 1.1,
    mood: "side",
    shoulders: [520, 430],
  },
];

export default function AreaPicker() {
  const router = usePageRouter();
  const user = useUserStore((state) => state.user);
  const showToast = useToastStore((state) => state.show);
  const goToSignin = useGoToSignin();
  const { status, choices, start, enter, cancel } = useAreaEntry(
    (roomId) => {
      showToast(`${getAreaByRoomId(roomId)?.name} 입장권을 받았어요`);
      router.push(`/chatrooms/${roomId}`);
    },
    { confirm: true }
  );
  const [question, setQuestion] = useState<"location" | "signin" | null>(null);

  const locate = () => {
    setQuestion(null);
    start();
  };

  const handleStart = async () => {
    if (!user) return setQuestion("signin");
    if (await needsLocationPrompt()) return setQuestion("location");
    locate();
  };

  if (status === "choose" || status === "entering") {
    return (
      <EntryTicket
        areas={choices}
        isEntering={status === "entering"}
        onEnter={enter}
        onCancel={cancel}
      />
    );
  }

  if (status === "locating") {
    return (
      <TabPage
        wide
        backdrop={
          <div className={styles.searchers}>
            <Friends width={390} height={470} friends={SEARCHERS} />
          </div>
        }
      >
        <div role="status">
          <Hero
            title="위치를 찾고 있어요"
            actions={
              <Button variant="line" onClick={cancel}>
                그만두기
              </Button>
            }
          >
            허용할지 물으면 허용을 눌러 주세요. 좌표는 이 기기 밖으로 보내지
            않아요.
          </Hero>
        </div>
      </TabPage>
    );
  }

  return (
    <TabPage
      wide
      backdrop={
        <nav aria-label="톡방" className={styles.rooms}>
          <div className={styles.phone}>
            <RoomPile shape="phone" />
          </div>
          <div className={styles.wide}>
            <RoomPile shape="wide" />
          </div>
        </nav>
      }
    >
      <Hero
        title="동네 소식, 지금 바로"
        actions={
          <>
            <Button
              data-show-for="non-operator"
              icon="locate"
              onClick={handleStart}
            >
              내 위치로 들어가기
            </Button>
            <ButtonLink variant="line" href="/map">
              지도 보기
            </ButtonLink>
          </>
        }
      >
        {/* 둘 다 그려 두고 globals.css가 고른다. 쓸 수 있는지는 방에 들어갈 때 서버가 확인한다. */}
        <span data-show-for="operator">
          <Lines>
            모든 동네 입장권이 있어요. 동네를 누르면 바로 쓸 수 있어요.
          </Lines>
        </span>
        <span data-show-for="non-operator">
          <Lines>
            교통, 먹거리, 행사 뭐든 좋아요. 그 지역 소식을 톡방에서 빠르게
            나눠요.
          </Lines>
        </span>
      </Hero>

      {question === "location" && (
        <AskLocationDialog
          onClose={() => setQuestion(null)}
          onConfirm={locate}
        />
      )}
      <EntryDialog
        status={question === "signin" ? "signin" : status}
        onClose={() => {
          setQuestion(null);
          cancel();
        }}
        onRetry={locate}
        onSignin={goToSignin}
      />
    </TabPage>
  );
}
